import Link from "next/link";
import { ArrowUpRight, CalendarDays, Globe, Mail, MessageCircle, Phone, UserRoundPlus } from "lucide-react";
import { SocialIcon } from "@/components/icons/social-icon";
import { CompanyAvatar } from "./company-avatar";
import { buttonClass } from "@/components/ui/button";
import { LogoMark } from "@/components/marketing/logo";
import { APP_NAME, SIGNUPS_OPEN } from "@/lib/config";
import { nairaFull } from "@/lib/format";
import { goalLabel, isOfferedGoal, socialLabel } from "@/lib/profiles/constants";
import { contactActions, displayUrl, type ContactAction } from "@/lib/profiles/links";
import type { PublicProfile } from "@/lib/profiles/types";
import { CardKeeper, type Viewer } from "./card-keeper";
import { ConversationStarter } from "./conversation-starter";
import { SaveContactButton } from "./save-contact-button";
import { TrackedLink } from "./tracking";

const ACTION_ICON: Partial<Record<ContactAction["kind"], React.ReactNode>> = {
  email: <Mail className="size-5" aria-hidden />,
  phone: <Phone className="size-5" aria-hidden />,
  whatsapp: <SocialIcon platform="whatsapp" />,
  website: <Globe className="size-5" aria-hidden />,
};

type Props = {
  profile: PublicProfile;
  /** In preview, links still render but analytics and vCard download are off. */
  preview?: boolean;
  /** Set when this person is an approved mentor taking paid messages. */
  offer?: { priceKobo: number; firstName: string } | null;
  /** Opened from an event page: payments started here credit that event's partner. */
  eventSlug?: string | null;
  /** Who is looking: members keep the card in Contacts, visitors on their phone. */
  viewer?: Viewer;
  source?: "qr" | "link";
  /**
   * A speaker card a partner made (/s/<slug>): no account behind it, so no
   * counting, keeping or messaging; its own vCard; says who added it.
   */
  speakerCard?: { eventSlug: string; eventName: string; partnerName: string } | null;
};


/**
 * The visitor-facing card. Receives only the public projection of a profile,
 * so private fields cannot leak into the rendered HTML.
 */
export function ProfileView({ profile, preview = false, offer = null, viewer = "visitor", source = "link", eventSlug = null, speakerCard = null }: Props) {
  const slug = preview || speakerCard ? null : profile.slug;
  const allActions = contactActions(profile);
  // Icon-only quick actions under Save contact: email, WhatsApp, call, website.
  const ORDER: ContactAction["kind"][] = ["email", "whatsapp", "phone", "website"];
  const actions = allActions
    .filter((a) => a.kind !== "sms")
    .sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const email = profile.contacts.find((c) => c.type === "email")?.value ?? null;
  // One networking goal per card (older cards may have saved several; show the first).
  const goal = profile.networkingGoals.find(isOfferedGoal) ?? null;
  const subtitle = [profile.title, profile.organization].filter(Boolean).join(" · ");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <section className="rounded-2xl border border-border bg-surface px-5 pb-5 pt-7 text-center">
        <CompanyAvatar name={profile.fullName} src={profile.avatarUrl} organization={profile.organization} className="size-24 text-2xl" />
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-ink">{profile.fullName}</h1>
        {subtitle && <p className="mt-1 text-[15px] text-ink-2">{subtitle}</p>}
        {profile.joinedYear && (
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-ink-3">
            <CalendarDays className="size-3.5" aria-hidden />
            Joined {profile.joinedYear}
          </p>
        )}
        {profile.bio && <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-ink-2">{profile.bio}</p>}

        {goal && (
          <p className="mt-4">
            <span className="inline-block rounded-full bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
              Open to {goalLabel(goal).toLowerCase()}
            </span>
          </p>
        )}

        <div className="mt-6">
          {preview ? (
            <span className={buttonClass({ size: "lg", className: "w-full cursor-default" })} aria-disabled>
              <UserRoundPlus className="size-5" aria-hidden />
              Save contact
            </span>
          ) : (
            <SaveContactButton
              profile={profile}
              {...(speakerCard ? { href: `/s/${profile.slug}/vcard`, trackSlug: null } : {})}
              eventSave={
                speakerCard
                  ? { event: speakerCard.eventSlug, cardKind: "card" }
                  : eventSlug && viewer !== "owner"
                    ? { event: eventSlug, cardKind: "member" }
                    : null
              }
            />
          )}
          {offer && !preview && (
            <Link
              href={eventSlug ? `/subscribe/${profile.slug}?event=${eventSlug}` : `/subscribe/${profile.slug}`}
              // Long names or prices wrap onto a second line; the icon always keeps its size.
              className={buttonClass({ variant: "secondary", size: "lg", className: "mt-3 h-auto! min-h-12 w-full whitespace-normal! px-4! py-2.5 text-[15px]! leading-snug" })}
            >
              <MessageCircle className="size-5 shrink-0" aria-hidden />
              <span className="min-w-0 text-balance [overflow-wrap:anywhere]">
                Message {offer.firstName} · <span className="whitespace-nowrap">{offer.priceKobo === 0 ? "Free" : `${nairaFull(offer.priceKobo)}/month`}</span>
              </span>
            </Link>
          )}
        </div>

        {actions.length > 0 && (
          <ul className="mt-4 flex flex-wrap justify-center gap-3" aria-label="Contact">
            {actions.map((a) => (
              <li key={a.key}>
                <TrackedLink
                  slug={slug}
                  event={a.event}
                  href={a.href}
                  {...(a.kind === "website" || a.kind === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="grid size-12 place-items-center rounded-full border border-border bg-surface text-ink transition-[background-color,border-color,scale] duration-100 ease-out hover:border-border-strong hover:bg-surface-2 active:scale-[0.94]"
                  aria-label={`${a.label}: ${a.detail}`}
                  title={`${a.label}: ${a.detail}`}
                >
                  {ACTION_ICON[a.kind]}
                </TrackedLink>
              </li>
            ))}
          </ul>
        )}
      </section>

      {profile.socials.length > 0 && (
        <section aria-labelledby="socials-title" className="rounded-2xl border border-border bg-surface p-2">
          <h2 id="socials-title" className="sr-only">
            Social profiles
          </h2>
          <ul className="divide-y divide-border">
            {profile.socials.map((s, i) => (
              <li key={`${s.platform}-${i}`}>
                <TrackedLink
                  slug={slug}
                  event="social_click"
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer me"
                  className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-surface-2"
                >
                  <span className="grid size-9 place-items-center rounded-full bg-surface-2 text-ink">
                    <SocialIcon platform={s.platform} className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{socialLabel(s.platform)}</span>
                    <span className="block truncate text-xs text-ink-3">{displayUrl(s.url)}</span>
                  </span>
                  <ArrowUpRight className="size-4 text-ink-3" aria-hidden />
                  <span className="sr-only">(opens in a new tab)</span>
                </TrackedLink>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConversationStarter
        profile={{
          fullName: profile.fullName,
          title: profile.title,
          organization: profile.organization,
          networkingGoals: goal ? [goal] : [],
        }}
        email={email}
        slug={slug}
      />

      {speakerCard && (
        <p className="px-2 text-center text-xs leading-relaxed text-ink-3">
          Speaker at{" "}
          <Link href={`/e/${speakerCard.eventSlug}`} className="underline hover:text-ink">
            {speakerCard.eventName}
          </Link>
          . This card was added by {speakerCard.partnerName}. Is this you?{" "}
          <Link href="/support" className="underline hover:text-ink">
            Ask us to change or remove it
          </Link>
          .
        </p>
      )}

      {speakerCard ? (
        <div className="sticky bottom-4 pb-2">
          <Link href={CREATE_HREF} className={CREATE_BAR}>
            <CreateBarContent />
          </Link>
        </div>
      ) : preview ? (
        <>
          <div className={CREATE_BAR} aria-hidden>
            <CreateBarContent />
          </div>
          <p className="pb-4 text-center text-xs text-ink-3">Preview — this is what visitors see.</p>
        </>
      ) : (
        // Floats at the bottom of the screen while visitors scroll the card.
        <CardKeeper
          slug={profile.slug}
          fullName={profile.fullName}
          source={source}
          viewer={viewer}
          barClass={CREATE_BAR}
          fallback={{ href: CREATE_HREF, content: <CreateBarContent /> }}
        />
      )}
    </div>
  );
}

// During the private beta, the log-in page offers access codes and early access.
const CREATE_HREF = SIGNUPS_OPEN ? "/sign-up" : "/sign-in";
const CREATE_BAR =
  "flex h-12 items-center justify-between rounded-[6px] bg-accent px-4 text-white shadow-[0_4px_12px_-6px_rgb(0_0_0/0.25)]";

function CreateBarContent() {
  return (
    <>
      <span className="flex items-center gap-2 text-[15px] font-semibold">
        <LogoMark inverted className="size-5" />
        {APP_NAME}
      </span>
      <span className="text-[13px] font-medium">Try it for free</span>
    </>
  );
}
