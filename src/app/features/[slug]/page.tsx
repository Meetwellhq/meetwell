import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  AnalyticsPreview,
  CardPreview,
  ContactsPreview,
  EventPreview,
  MentorPreview,
  SparkPreview,
  StarterPreview,
} from "@/components/marketing/card-preview";
import { GoodToKnow } from "@/components/marketing/good-to-know";
import { IcebreakerVideo } from "@/components/marketing/icebreaker-video";
import { Journey, Panel } from "@/components/marketing/landing";
import { MoreFeatures } from "@/components/marketing/more-features";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { ButtonLink } from "@/components/ui/button";
import { getSiteUrl, isSupabaseConfigured, JOIN_CTA } from "@/lib/config";
import { FEATURES, featureBySlug, visibleFeatures, type FeatureSlug } from "@/lib/features";
import { isSparkOn } from "@/lib/spark";
import { qrSvg } from "@/lib/qr";
import { getCurrentUser } from "@/lib/supabase/server";

export function generateStaticParams() {
  return FEATURES.map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/features/[slug]">): Promise<Metadata> {
  const feature = featureBySlug((await params).slug);
  return feature ? { title: feature.name, description: feature.intro } : { title: "Feature" };
}

async function isSignedIn() {
  if (!isSupabaseConfigured()) return false;
  try {
    return !!(await getCurrentUser());
  } catch {
    return false;
  }
}

function Visual({ slug, qr }: { slug: FeatureSlug; qr: string }) {
  switch (slug) {
    case "qr-card":
      return <CardPreview qrSvg={qr} />;
    case "icebreaker":
      return (
        <div className="w-full max-w-md">
          <StarterPreview />
        </div>
      );
    case "contacts":
      return <ContactsPreview />;
    case "spark":
      return <SparkPreview />;
    case "mentoring":
      return <MentorPreview />;
    case "analytics":
      return <AnalyticsPreview />;
    case "events":
      return <EventPreview />;
  }
}

export default async function FeaturePage({ params }: PageProps<"/features/[slug]">) {
  const feature = featureBySlug((await params).slug);
  const spark = await isSparkOn();
  // The Spark page is hidden until Spark launches.
  if (!feature || (feature.slug === "spark" && !spark)) notFound();
  const signedIn = await isSignedIn();
  const cta = signedIn ? "/dashboard" : JOIN_CTA.href;
  const ctaLabel = signedIn ? "Go to your dashboard" : JOIN_CTA.label;
  // "More from Meetwell": every other feature, starting with the one after this (wrapping round).
  const shown = visibleFeatures(spark);
  const at = shown.findIndex((f) => f.slug === feature.slug);
  const others = [...shown.slice(at + 1), ...shown.slice(0, at)];
  const qr = await qrSvg(getSiteUrl(), { margin: 1 });

  return (
    <div className="light-only flex min-h-full flex-col bg-surface">
      <SiteHeader signedIn={signedIn} />
      <main className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col gap-16 px-3 pb-3 sm:px-4 lg:gap-[100px]">
        <Panel>
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-accent">{feature.name}</p>
              <h1 className="mt-4 font-display text-fluid-title leading-[1] tracking-tight text-ink">{feature.title}</h1>
              <p className="mt-6 max-w-lg text-fluid-lead leading-relaxed text-ink-2">{feature.intro}</p>
              <div className="mt-8">
                <ButtonLink href={cta} size="lg">
                  {ctaLabel}
                  <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
            </div>
            {feature.slug === "icebreaker" ? (
              // The demo video brings its own sage ground, so it is the panel.
              <div className="flex justify-center">
                <IcebreakerVideo />
              </div>
            ) : (
              <div className="relative flex min-h-[24rem] items-center justify-center overflow-hidden rounded-[1.25rem] bg-sage p-4 pb-20 sm:min-h-[28rem] sm:p-10 sm:pb-20">
                <Visual slug={feature.slug} qr={qr} />
              </div>
            )}
          </div>
        </Panel>

        {/* The landing page's stacking step cards, with this feature's own steps and an icon for each. */}
        <Panel className="bg-surface-2!">
          <div className="max-w-2xl">
            <p className="text-sm font-medium uppercase tracking-wider text-accent">How it works</p>
            <h2 className="mt-2 font-display text-fluid-h2 leading-[1.05] tracking-tight text-ink">
              {feature.name} in three steps.
            </h2>
          </div>
          <div className="mt-7 sm:mt-10">
            <Journey
              moments={feature.steps.map((s, i) => ({
                title: s.title,
                body: s.body,
                steps: [],
                tint: i % 2 ? "bg-clay" : "bg-sage",
                visual: (
                  <span className="grid size-24 place-items-center rounded-[1.75rem] bg-surface shadow-md sm:size-28">
                    <s.icon className="size-10 text-accent sm:size-12" />
                  </span>
                ),
              }))}
            />
          </div>
        </Panel>

        {/* One card open at a time, white cards on light grey. */}
        <Panel className="bg-surface-2!">
          <h2 className="font-display text-fluid-h2 leading-[1.05] tracking-tight text-ink">Good to know</h2>
          <div className="mt-8 sm:mt-10">
            <GoodToKnow items={feature.details} />
          </div>
        </Panel>

        {/* Every other feature as a card with its landing page illustration, starting with the next one. */}
        <Panel className="overflow-clip">
          <MoreFeatures features={others} qrSvg={qr} />
        </Panel>
      </main>
      <SiteFooter wide />
    </div>
  );
}
