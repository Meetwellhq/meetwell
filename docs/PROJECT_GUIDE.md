# Meetwell project guide

Context for anyone (human or AI) picking up this project. Last updated 21 October 2026.
Read this before changing anything. For the story of how it was built, the founder's
preferences and past decisions, read [PROJECT_HISTORY.md](PROJECT_HISTORY.md) too.

## Ground rules from the founder (Rasheed)

- **Never deploy without an explicit "yes, deploy" from Rasheed, every time.** Pushing to
  `main` deploys to production automatically, so never `git push` to `main`, run
  `vercel deploy`, or trigger a Vercel deployment without that go-ahead. Commit locally,
  then ask.
- Explain things in plain language. Rasheed is the founder, not a developer.
- Database changes are applied by Rasheed by hand in the Supabase SQL Editor. When a change
  needs SQL, give the exact SQL to paste (no placeholders that look like values), and check
  from outside afterwards that it took effect.
- Keep copy short and human. Avoid long dashes and stacked phrases that read as AI-written.
- Show, don't just tell: for visual changes, render it (browser or a preview file) and show
  Rasheed before committing; for emails, render an HTML preview.
- Never put secrets or personal data in the repo. It is **public** (view-only licence).

## What Meetwell is

A networking card with its own QR code. Someone scans it with their phone camera (no app),
saves the contact in one tap (vCard), and gets a ready-made, editable first message.
Live at **https://meetwell.me**. Built in Lagos, Nigeria.

Status: **private beta**. Public sign-up is closed. People join a waiting list; Rasheed
invites them from an admin page; they sign up with a personal access code.

## Stack and services

| Piece | What it is | Notes |
| --- | --- | --- |
| Code | Next.js 16 (App Router, Server Actions, `proxy.ts`), React 19, TypeScript, Tailwind 4 | GitHub: `Meetwellhq/meetwell` (public repo, "all rights reserved" licence) |
| Hosting | Vercel, project `meetwell`, team "Meetwell" (Hobby plan; team ID `team_dSWwctnyg2mSiCL34Qbew1Ey`, slug `riskat-bolajoko-foundation`, for the Vercel MCP) | Auto-deploys on push to `main`. Domain `meetwell.me` (DNS on Vercel) |
| Database, auth, storage | Supabase | RLS everywhere; public reads only through security-definer RPCs |
| App emails | Resend (`noreply@meetwell.me`) | Via Supabase SMTP (auth emails) and the Resend API (founder emails) |
| Mailbox | Zoho Mail: `info@meetwell.me`, aliases `hello@meetwell.me` and `support@meetwell.me` (support@ is the address shown on the site and in every email) | MX, SPF (`include:zohomail.com`) and DKIM (`zmail._domainkey`) on Vercel DNS |
| Scheduled jobs | Vercel Cron (daily) + Supabase `pg_cron` (nightly clean-up, reply reminders every 15 min) | See below |

This version of Next.js has breaking changes: read `node_modules/next/dist/docs/` before
writing Next.js code (see `AGENTS.md`).

## Commands

- `npm run dev` (local dev; often run as `npm run dev -- --port 3100`)
- `npx tsc --noEmit`, `npm run lint`, `npm test` (Vitest: unit tests + PGlite database tests)
- `npm run build` (production build)
- `npm run test:smoke` (Playwright, read-only checks of the live site; `BASE_URL=http://localhost:3100` for local)

**Automatic checks (GitHub Actions).** `.github/workflows/checks.yml` runs types, lint, all tests and a build on
every push and pull request. `.github/workflows/smoke.yml` runs the Playwright checks (`e2e/smoke.spec.ts`) against
meetwell.me after Checks finishes on main, daily at 07:00 UTC, and by hand (Vercel does not report deploys to GitHub here). They never
sign up, pay or save anything. A failure shows as a red cross on the commit and GitHub emails the repo owner.

Database tests (`tests/db/rls.test.ts`) run every migration in `supabase/migrations` against an
in-process Postgres (`tests/db/supabase-stubs.sql` fakes the Supabase bits). Add a test with
every migration.

## Environment variables

| Name | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Vercel + `.env.local` | Supabase connection (public keys only; the app never uses the service role key) |
| `NEXT_PUBLIC_SITE_URL` | Vercel (production) = `https://meetwell.me` | Absolute links, QR codes, email links |
| `RESEND_API_KEY` | Vercel (production, sensitive) | Founder emails. Without it, emails are skipped (fine locally) |
| `CRON_SECRET` | Vercel (production, sensitive) | Protects the daily reminders and matching jobs. Must equal `internal_settings.cron_secret` in Supabase |
| `PAYSTACK_SECRET_KEY` | Vercel (production, sensitive) + `.env.local` for testing | Spark credits. Test key (`sk_test_…`) first; live key only with Rasheed's OK. Without it the credit packs are hidden. The webhook and return page also need `CRON_SECRET` |
| `NEXT_PUBLIC_SENTRY_DSN` | Vercel (production) | Sentry error reports (`src/instrumentation.ts`, `src/instrumentation-client.ts`, settings in `src/lib/sentry.ts`: errors plus 10% tracing, release = Vercel commit, no IPs/cookies, no replay or feedback widget). Without it Sentry is off. Listed in the Privacy notice. Org `meet-well`, project `meetwell` |
| `SENTRY_AUTH_TOKEN` | Vercel (production, sensitive) | Lets the build upload source maps to Sentry (`withSentryConfig` in `next.config.ts`) so error reports show readable code. Optional |
| `RESEND_WEBHOOK_SECRET` | Vercel (production, sensitive) | Signing secret of the Resend webhook (`/api/resend/webhook`) that records delivered, opened, clicked and bounced for New email sends. Without it events are refused. Needs `CRON_SECRET` too |
| `ANTHROPIC_API_KEY` | Vercel (production, sensitive) | Claude for AI Network Matching. Without it, matching falls back to rule-based picks and template reasons |

## Key features and where they live

- **Landing page**: `src/app/page.tsx`, `src/components/marketing/*`. Hero photo
  `public/hero/hero-photo.webp`. Link preview image `src/app/opengraph-image.png` (a
  screenshot of the hero; retake it if the hero changes).
- **Private beta switch**: `SIGNUPS_OPEN` in `src/lib/config.ts` (false). The database also
  enforces invite-only sign-up (see access codes).
- **Waiting list**: `/early-access`, `joinWaitlist` in `src/lib/auth/actions.ts`. Duplicate
  emails show an error. New joiners get a founder welcome email. Each person gets a waiting-list number
  (`join_number`, in order of joining; `join_waitlist_numbered`, `20261215000000_waitlist_number.sql`), shown on
  screen and in the welcome email.
- **Waiting-list updates**: people are told on sign-up they'll get occasional updates. Each
  waitlist row has a private `unsubscribe_token`; `/unsubscribe?t=…` sets `unsubscribed_at`
  (invites still go out). Any update email must include that link and skip unsubscribed people.
- **Age check**: every sign-up form has a required "at least 18" tick box (`confirmAge` on `AuthForm`; `signUp` refuses
  without it).
- **Access codes**: `/access-code` (prefilled from `?code=`). A trigger on `auth.users`
  refuses new accounts without a valid code and uses it up. Codes live in
  `public.access_codes`. To reopen public sign-up later: make `public.invite_only()` return
  false and set `SIGNUPS_OPEN = true`.
- **Shared codes** (`/admin/codes`, `20261211000000_shared_codes.sql`): one access code for a whole event (first: DevFest
  Abeokuta). Rasheed sets a name, the code, how many people and the last day (Lagos time); anyone can join with it (no
  experience rule, unlike partner links). Each sign-up is kept in `code_signups` (who joined with it), and the page shows
  joined and published counts, the link `/access-code?code=…` and a QR download (`/admin/codes/qr`). "Turn off" ends it at once.
  "Delete" removes a shared code for good, with its who-joined list; accounts made with it stay
  (`admin_delete_shared_code`, `20261221000000_delete_shared_code.sql`).
- **Log in page**: `/sign-in` shows the private beta chooser; `?method=email` shows the form.
- **Cards**: public card `/p/[slug]` (`src/components/profile/profile-view.tsx`) with a
  floating green "Try it for free" bar. Editor in `/dashboard/profile`.
- **Title and company pickers**: `src/lib/profiles/careers.ts` holds the suggested titles (tech
  careers) and companies; both stay free text ("Other"). `findCompany()` matches a card's
  organisation to a company, and `CompanyAvatar` shows its logo (`public/companies/*.png`, 96px,
  from each company's own site icon) or a building icon on the photo. Paystack, Access Bank and
  Dangote have no logo file yet (Paystack blocks downloads, Dangote's site was down, Access only
  has a 16px icon); add a 96px PNG and set `logo` to use one.
- **QR codes**: `src/lib/qr.ts`. Error correction H with the Meetwell logo in the middle; PNG
  rendered with `sharp`. The QR encodes the profile URL only.
- **Admin area**: `/admin` (`src/app/admin/`), with its own log-in page `/admin/sign-in` (`adminSignIn`
  refuses non-admin accounts), for the separate admin account admin@meetwell.me
  (`public.admins`; everyone else gets a 404). Separate pages: Overview, Waiting list (Invite/Resend),
  Users (`/admin/users`; card status, photo, views, QR scans, saves, reminder tags; mentors (4+ years) vs mentees with the ratio, `20261124000000_admin_members_roles.sql`; 10 per page with search, role, card and sort filters in the address; the admin area
  says "users", member pages say "members"), Mentors, Messages, Announcements, Payments;
  shared bits in `src/components/admin/admin-ui.tsx`. Admin accounts have no card: they're sent from /dashboard and /onboarding to /admin, and are
  left out of Members, announcements and reminders (`20261105000000_admin_account.sql`).
  `/dashboard/invites` redirects to `/admin`. Database functions refuse non-admins. The Overview
  (`admin_metrics()`, `20261106000000_admin_metrics.sql`) shows revenue, MRR/ARR (run rate: last 30
  days of credit sales), growth and Spark numbers with two charts; revenue shows in US dollars via
  `src/lib/fx.ts` (daily rate from open.er-api.com, attribution shown; falls back to naira).
- **Spark has two sides**, decided by years of experience (`MENTOR_MIN_YEARS` = 4 in
  `src/lib/matching/constants.ts`, same line in SQL): under 4 get introductions; 4+ are only
  recommended (`20261103000000_spark_roles.sql`). Years and field are asked in onboarding (step
  "Your experience", `saveExperience` in `src/lib/matching/actions.ts`) or on the Spark page if
  missing. 4+ members see a checklist and how often they were introduced (`my_spark_mentor_stats`).
  A manual review of 4+ members is planned before paid features; not built yet.
- **Spark is PAUSED** (26 Oct 2026) until Meetwell has 5,000 users with about as many mentors as mentees (1:1;
  `SPARK_LAUNCH_USERS` in `src/lib/spark.ts`). One switch: `public.spark_enabled()` (`20261129000000_spark_switch.sql`),
  flipped by the "Spark launch" card on the admin Overview (`admin_set_spark_enabled`, progress from
  `admin_spark_progress`; it rebuilds every page). Read it with `isSparkOn()`. While off, Spark is hidden completely:
  menu, `/dashboard/matches` (redirects to /dashboard), landing, feature pages (`visibleFeatures`), footer, About,
  Support, the Spark emails in admin; the matching job skips; credits can't be bought; experience wording and profile
  emails have Spark-free versions; and the profile score counts 6 items (photo, title, bio, public contact, a social media link, years), in SQL and
  in `profileCompleteness(p, spark)`. Database tests switch it on in setup. Terms and Privacy still describe Spark.
- **Spark (AI Network Matching)**: `/dashboard/matches` (shown to members as "Spark"; the URL stays /matches so old email links work) (opt-in + private fields: field, experience,
  looking for, city; list of matches). Recommends only people with 4+ years, a profile
  photo and more experience than the member, in the same or a related field
  (`20261031000000_matching_min_experience.sql`). 1 free match per member per calendar month (Lagos time; was 5 until `20261123000000_spark_one_free_a_month.sql`), credits add more at most one a day. The limit is `spark_free_per_month()` in SQL; keep `SPARK_FREE_PER_MONTH` in `src/lib/matching/constants.ts` in step. Daily job
  `src/app/api/cron/matches/route.ts` (09:00 UTC): `matching_due_users()` → `matching_candidates()`
  (scores: field, extra years, mentoring, city; small penalty per recent recommendation; no
  repeats; photo required) → `chooseMatch()` in `src/lib/matching/engine.ts` (Claude `claude-opus-5-5`, low effort,
  structured output; falls back to rules) → `record_match()` → match email. One-way: only the less
  experienced member is told. Up to ~60 members per run on the current Vercel plan.
  Only members with a confirmed account and a profile at least 80% complete are matched or
  recommended (`profile_completeness()` in SQL, `src/lib/matching/completeness.ts` for the page;
  keep them in step). While Spark is off the score counts 6 items (photo, title, bio, public contact, a social
  media link, years; `20261203000000_profile_score_social.sql`), shown as Profile strength on Edit card. Members under 80% get a one-time `profile_incomplete` reminder; without a
  photo, 4+ years get "people want to learn from you" copy, others "a photo gets you matches".
- **Spark credits (Paystack)**: members under 4 years buy packs on the Spark page (`SparkCredits`,
  `buyCredits` in `src/lib/payments/actions.ts`). Prices live in `public.credit_packs`
  (`20261104000000_spark_credits.sql`), never in the browser. `start_credit_purchase()` makes a pending
  payment with a `mw_…` reference; Paystack's page takes the money; credits are added only by
  `confirm_payment()` (CRON_SECRET-protected, checks amount and currency, adds once) after
  `confirmWithPaystack()` re-checks the payment by API. Two ways in: the return page
  `/api/paystack/callback` and the webhook `/api/paystack/webhook` (HMAC-SHA512 signature checked;
  set `https://meetwell.me/api/paystack/webhook` in Paystack → Settings → API Keys & Webhooks).
  `public.credit_ledger` has one row per credit added or used; `record_match()` uses a credit only
  after the free one in a month. Payments list in /admin. Refunds by hand in Paystack.
- **Messages**: private conversations between a member (under 4 years) and a mentor (4+), in
  `/dashboard/messages` (list) and `/dashboard/messages/[id]` (thread, refreshes every 8s). The Messages tab
  only shows for people with a conversation, with an unread count. All rules live in
  `20261107000000_messaging.sql` (`send_message` etc.): participants only, member writes first, 1–2,000
  characters, 30 an hour, read-only after `access_until`, blocks both ways, 3 open reports pause
  someone. Email alert only for the first message each person sends in a conversation, LinkedIn-style
  (sender photo, title, preview, Reply; `claim_message_email`, CRON_SECRET, `20261109000000_first_message_email.sql`),
  off in Settings or via `/unsubscribe/messages?t=`. Message emails come from "Name via Meetwell" <messages-noreply@meetwell.me> (`messageFromLine`).
  Reply reminder: a message unanswered for 4 hours emails the person it waits on, once (`claim_reply_reminders`,
  `20261111000000_reply_reminders.sql`), via `/api/cron/reply-reminders`, called every 15 minutes by the Supabase
  pg_cron job `reply-reminders` (pg_net `http_get` with the cron secret from `internal_settings`). Admins open
  free test conversations and handle reports in `/admin/messages`; they never see chats, only reported
  messages with up to 3 either side. Rules page: `/community-rules`. Phase 4 will set `access_until`
  from paid subscriptions.
- **Mentors and paid messages (phase 4)**: members with 4+ years apply on `/dashboard/mentor`
  ("Mentoring" tab; checks: 4+ years, photo, 80%+, published, confirmed); Rasheed
  approves in `/admin/mentors`. Approved mentors choose Free or a 30-day price (N2,000–N20,000; free = `price_kobo` 0,
  `20261117000000_free_mentoring.sql`: "Message X · Free" opens a 30-day conversation with `start_free_conversation`, no
  payment, renewable for free). Paid mentors' card shows
  "Message {name} · price" → `/subscribe/[slug]` → Paystack. `confirm_payment()` opens/extends the
  conversation by 30 days and puts 80% in the mentor's wallet (`wallet_ledger`), available after 7 days.
  Withdrawals: N5,000 minimum to a Paystack-checked bank account (`payout_accounts` keeps only bank, name,
  last 4 and Paystack's recipient code); Rasheed approves each in /admin/mentors and it's sent by Paystack
  Transfer (needs the Registered Business upgrade, and Transfers OTP turned off for API transfers); the
  webhook records transfer.success/failed. Failed or rejected withdrawals return to the wallet. Refunds:
  /admin/mentors flags "No reply in 7 days"; Refund calls Paystack's refund API, takes the mentor's share
  back and ends access. Renewal reminder 3 days before the end (daily reminders job). Admin revenue counts
  only Meetwell's share. All in `20261108000000_mentor_subscriptions.sql`.
- **Contacts and sign-up through a card**: `/dashboard/contacts` (`20261114000000_contacts.sql`). A logged-in
  member who opens a card keeps it (`save_contact`, from `CardKeeper` on `/p/[slug]`). Visitors keep cards on their
  phone (`src/lib/contacts/device.ts`, localStorage) and the card's bottom bar becomes "Keep X's card · Join free" →
  `/join?via=slug`. During the private beta a card counts as an invite: sign-up without a code works through a
  published member's card, up to 20 per card (`card_invite_profile`, `card_signups`, checked in the
  `enforce_access_code` trigger). Phone-saved cards ride along in sign-up data (`saved_cards`) and are imported by the
  trigger; anything left is imported on the next dashboard visit (`DeviceCardsImporter`). Owners see members (with a
  card) who saved them (`who_saved_me`). "Export all" downloads one .vcf (`/dashboard/contacts/export`).
- **Partners (step 1: links and tracking)**: `/admin/partners` lists every partner; `/admin/partners/[slug]` shows one (link, team, mentors they invited, everyone else; `admin_partner_people`, `20261120000000_admin_partner_people.sql`). Tables in `20261119000000_partners.sql`. An event platform
  (now: Haut Technology; ThinkUX was the first, partnership ended 2 Dec 2026) gets `/join?partner=<slug>`, which works as an invite (up to `max_signups`, 200 by default) and
  records the account in `partner_signups` for good (checked in `enforce_access_code`). Partner links are for 4+ years only: the join form asks for years, `signUp` and the trigger refuse under 4 (`20261122000000_partner_min_years.sql`), and onboarding fills the years in from sign-up. Rasheed gives the partner's
  team access by email (`admin_add_partner_member`; they need an account); they get a "Partner" tab
  (`/dashboard/partner`, `my_partners`, `partner_people`) showing who joined: public card details only once
  published, plus a Mentor badge. Step 2 (`20261121000000_partner_earnings.sql`): a trigger on `payments` gives the
  partner 10% of each subscription payment to a mentor who joined through it, for 12 months from that mentor's sign-up,
  taken from Meetwell's 20% (mentors keep 80%); a refund takes it back (`partner_ledger`). Ready to pay after 7 days.
  Rasheed pays partners by bank transfer and records it on the partner's admin page (`admin_record_partner_payout`).
  Admin revenue (`admin_metrics`) leaves the partner's share out. Partners see totals only (`my_partner_money`).
  "Delete partner" on its admin page (`admin_delete_partner`, `20261222000000_delete_partner.sql`) removes it with its link,
  team access, sign-up record, events, speaker cards and invites; accounts stay. Refused once it has any `partner_ledger`
  row or a payment or conversation from one of its event pages (pause the link instead).
  Step 3, event pages (`20261128000000_partner_events.sql`): public `/e/<slug>` with every speaker's card, an event QR
  (slides) and per-speaker QR (badges) from `/e/<slug>/qr[?speaker=]`. Speaker links carry `?event=<slug>` to the card,
  `/subscribe/<card>?event=` and `start_subscription_purchase(p_slug, p_event)`, which stores `payments.event_id` only if
  the mentor speaks at that active event. Such a payment earns the **event's** partner 10% for 12 months after the event's last day (`20261206000000_event_share_12_months.sql`; after that the normal sign-up rule applies), even if
  the mentor joined through another partner or none. Admins create events and add speakers (email or card link) on
  `/admin/partners/<slug>`; partner teams see their events on the Partner tab (`my_partner_events`). Partner teams can also
  create events (live at once), edit them and add or remove speakers there (`20261210000000_partner_manage_events.sql`,
  `src/lib/partners/actions.ts`, the shared `EventCard` with `who="team"`); deleting and hiding stay admin-only. Speakers
  are added straight away (Rasheed's choice, 27 Oct 2026). Partners never see a speaker's email: the server gets it from
  `claim_event_speaker_email` (cron secret), once per speaker per event (`event_speaker_emails`, kept after removal).
- **Speaker emails come from the organiser** (`20261220000000_speaker_email_reply_to.sql`): the invite, speaker card and
  "you're on the speaker page" emails are written in the partner's voice, signed "The <partner> team", sent as
  `"<Partner> via Meetwell" <events-noreply@meetwell.me>` (`organiserFromLine`; we can't send from their own domain:
  SPF/DMARC), with Reply-To the team member who added the speakers (claim functions return `reply_to`; support@ if unknown)
  and a small "Sent by Meetwell on behalf of …" line (`organiserNote` in `founder-emails.ts`).
- **Speaker invites (bulk)** (`20261217000000_event_speaker_invites.sql`, `src/lib/speaker-invites.ts`, `SpeakerInvites` in
  `src/components/admin/events-admin.tsx`, actions in `src/lib/partners/actions.ts`): on each event card (Partner tab and
  admin), paste names and emails or upload a CSV, up to 1,000 per event. People with a card are added at once and get the
  "you're a speaker" email; the rest get a single-use `SPK-…` access code by email (`speakerInviteEmail`, sent ~40 s per
  click, "Send the rest" for more, leftovers by the daily reminders job, one reminder after 3 days until the event).
  Signing up with that code or the invited email links the account (`auth_users_a_speaker_invite` trigger, runs before the
  access-code check and supplies the code when it was left out); making the card adds them to the event
  (`profiles_join_speaker_invites`). Teams see their list's status (waiting, invited, no card yet, joined) and can cancel
  an invite (its code stops working).
- **Event stats** (`20261223000000_event_stats.sql`, `src/lib/event-stats.ts`, `EventStatsPanel`, `EventTracker`,
  `recordEventActivity` in `src/lib/event-activity.ts`): a "How it's going" panel on each event card (admin and Partner
  tab, `event_stats()`): event page visits (and QR scans), speaker cards opened from the event (and badge scans), Save
  contact taps, sign-ups after visiting (and how many published a card), speakers with a photo, conversations started
  from the page, and the 5 most popular speakers. Counts are anonymous (`event_activity`, kept 13 months by the nightly
  clean-up). Visiting an event page or a speaker's card from it sets the `mw_event` cookie (30 days); `signUp` passes it
  as `via_event` and the `auth_users_z_event_signup` trigger records it in `event_signups`. Listed in the Privacy notice.
- **Speaker cards (no account)** (`20261218000000_speaker_cards.sql`, `src/lib/speaker-cards.ts`, `SpeakerCardsUpload` in
  `events-admin.tsx`, pages `/s/<slug>`, `/s/<slug>/vcard`, `/s/remove?t=`): a partner's team (or admin) uploads a CSV of
  speakers (template on the card; Excel/Sheets "Save as CSV"); each becomes a public card shown on the event page after
  member speakers, with Save contact and a badge QR (`/e/<slug>/qr?card=`). The uploader must tick that every speaker
  agreed (`consent_by`, `consent_at` kept). Only public details: the template has no phone/WhatsApp columns, the sheet
  reader ignores them, and `add_speaker_cards` never stores them (`20261224000000_speaker_cards_public_only.sql`; older
  cards keep any numbers they had, shown only where "show phone" was set, Rasheed's choice 2 Dec 2026). The email is kept
  only to tell the speaker: never on the public card or vCard, and private on their account if they claim it. Anyone already a member
  is added with their own card instead. Each card with an email gets `speakerCardEmail` (see card, claim with a single-use
  code, remove in one click). Claiming = signing up with that code (it is a speaker invite marked as already emailed):
  the card's details fill the new profile's empty fields and the speaker card is deleted. Listed in the Privacy notice.
  Photos (`20261219000000_speaker_photos.sql`, public bucket `speaker-photos`, one folder per event link name, writable
  only by that event's team via `can_manage_event_folder`): Google Drive links in the Photo link column are copied by the
  server as the partner (`copyDrivePhoto` in `src/lib/speaker-photos.ts`: Drive only, images only, 512px JPEG with sharp;
  ~20 s per upload, then "Copy Drive photos"; one that can't be copied is cleared so initials show), or photo files picked
  on the upload screen, matched to speakers by file name (`matchPhotos`), resized and uploaded from the browser.
  `set_speaker_card_photo` only accepts that event's folder. These photos are included in the speaker card's vCard.
- **Funding radar**: `/admin/funding` (`20261216000000_funding_radar.sql`, `src/lib/funding.ts`,
  `src/components/admin/funding-board.tsx`). Grants, accelerators, competitions, fellowships, investors and loans that
  suit Meetwell: amount, equity-free or not, deadline (empty = rolling), Nigeria/Africa/Global, who can apply, why it fits,
  what to prepare, a stage (New, Preparing, Applied, Shortlisted, Won, Not this time, Skipped) and notes. A weekly
  claude.ai scheduled task searches the web and posts finds to `/api/funding/import` with the partner radar's
  `RADAR_IMPORT_SECRET` (GET lists what's there; POST `{ items: [...] }` adds new ones, skips past deadlines, never
  overwrites); new finds are emailed to admin@meetwell.me. The daily reminders job emails once when a deadline is 7 days
  away for anything still New or Preparing (`claim_funding_reminders`; a changed deadline gets its own reminder).
- **Outreach tracker**: `/admin/outreach` (`20261113000000_outreach.sql`, `src/lib/outreach.ts`). Rasheed adds
  people he finds on X one at a time or by pasting a list (one per line: handle or link, optional name and note;
  `parseOutreachList`); names are optional ("Hi there") and editable. Each person gets a single-use access code (60 days), a "Copy message"
  with their name and invite link, and a status (to contact, messaged, replied, not interested). "Signed up" comes
  from the code being used. Nothing is sent automatically: messages go out by hand on X. No scraping or bulk
  emailing to collected addresses (X rules, NDPA consent, Resend's rules).
- **Founder emails**: `src/lib/founder-emails.ts` (pure templates, unit-tested) and
  `src/lib/email.ts` (sending). From "Rasheed from Meetwell" `<noreply@meetwell.me>`, reply-to
  `support@meetwell.me`, with Rasheed's photo (`public/founder/rasheed.jpg`).
- **Logo in emails and inboxes**: every email starts with `emailLogo()` and ends with `emailSocials()` (round icons `public/email/social-*.png` linking to `SOCIAL_LINKS`) (`public/email/logo.png`, a PNG
  because Gmail blocks SVG). Inbox sender picture uses BIMI: `public/bimi/meetwell.svg` (SVG Tiny PS) and a
  `default._bimi` TXT record; DMARC must be `p=quarantine` or stricter. Yahoo/AOL show it for free; Gmail and
  Apple need a paid VMC/CMC certificate (not bought yet).
- **Announcements**: one-off emails from the founder to every confirmed member, sent from the
  admin area ("Send Spark email", in paced batches; click again for the rest). Each person gets each
  announcement once (`public.announcements_sent`, `20261102000000_announcements.sql`; allowed kinds and the draft-only "Publish card" email in `20261125000000_publish_card_announcement.sql`). Template:
  `sparkBetaEmail` in `src/lib/founder-emails.ts`.
- **New email** (`/admin/announcements/new`): pick a ready-made email (Publish card, Add a photo, Finish profile,
  Try Spark, Mentoring; list in `src/lib/admin/campaigns.ts`, templates in `founder-emails.ts`) and who gets it (role,
  card, no photo, under 80%, last logged in), see the count, the first names and a preview, send a test to yourself, then
  send in batches of 40. Every send is logged in `public.email_sends` so nobody gets the same email twice, unless
  "Send again after N days" is chosen; older one-off announcements count as sent (`20261126000000_email_campaigns.sql`).
  Results (`20261127000000_email_results.sql`) show under "Sent with New email" on Announcements: delivered, opened,
  clicked (from Resend's webhook, matched by the Resend id kept per send) and "did it" (worked out from the profile now:
  published, has a photo, 80%+, Spark on, years added). Resend setup: Domains → meetwell.me → turn on click tracking (and
  open tracking); Webhooks → add `https://meetwell.me/api/resend/webhook` with email.delivered, opened, clicked, bounced,
  then put its signing secret in `RESEND_WEBHOOK_SECRET`. The Privacy notice says emails may record opens and clicks.
  A "write your own" email (with an unsubscribe link for news) is the planned next step.
- **Changelog**: big new features only, with Rasheed's OK (see Deploying). `/changelog` is built from `CHANGELOG.md` (`src/lib/changelog.ts` reads the small
  Markdown subset used there). Linked in the footer. Add a dated `## D Month YYYY: Title` entry per release.
- **Automatic reminders**: `src/app/api/cron/reminders/route.ts`, scheduled in `vercel.json`
  (08:00 UTC daily). `public.claim_reminders()` picks who is due and records each send in
  `public.reminders_sent`, so every reminder goes out at most once per person:
  unused invite (3 days), unconfirmed email (1 to 14 days, Supabase re-sends), draft card
  (2 days), published but no QR scans (7 days), profile under 80% (1 day after publishing).
- **Nightly clean-up**: `pg_cron` job `purge-profile-events` (03:00 UTC) deletes engagement
  events older than 13 months, as the Privacy notice promises.
- **Legal**: `/terms` and `/privacy`, written for Nigerian law (Constitution s.37, NDPA 2023,
  FCCPA 2018). The Terms are the lawyer-reviewed text (effective 28 October 2026), word for word; how they
  are laid out is in [LEGAL_STYLE.md](LEGAL_STYLE.md). Privacy is not yet lawyer-reviewed. Run by **Meet Well Limited (RC 9952279)**, incorporated
  21 October 2026 (`COMPANY_NAME`, `COMPANY_RC` in `src/lib/config.ts`; shown in the footer, Terms, Privacy).

## Test database

Local dev uses a **separate Supabase project, `meetwell-test`** (set up 23 Oct 2026), never the live one.
`.env.local` points at it (its URL, publishable key and its own `CRON_SECRET`); the live values are kept in
`.env.live-db.local` (gitignored) for the rare case you need them. Sentry is off locally.

- **Set up or rebuild:** `npm run test-db:sql` writes `docs/private/test-db-setup.sql` (every migration plus a
  fresh cron secret and the reusable access code `TESTMEETWELL`) and the secret to
  `docs/private/test-db-cron-secret.txt`. Paste the SQL into the **test** project's SQL Editor on an empty
  database, then copy the secret into `CRON_SECRET` in `.env.local`.
- **New migrations:** run them on the test project yourself with `npm run test-db:run -- <file.sql>` (uses
  `TEST_DATABASE_URL` in `.env.local`, the test project's session pooler; the script refuses any other
  project), check they work, then give Rasheed the SQL for live. He only ever runs SQL on live.
- **Accounts:** test logins are in `docs/private/test-db-accounts.md` (test admin `admin+test@meetwell.me`, made
  admin with `insert into public.admins`). "Confirm email" is **off** in the test project (Authentication → Sign In /
  Providers → User Signups), so test sign-ups send no email: made-up test addresses bounced and Supabase warned us
  (23 Oct 2026). Keep it off there, and on in live.

## Testing payments locally

Tested end to end on 22 Oct 2026 (credits and a mentor subscription). Use a Paystack **test** key in
`.env.local`, run `npm run dev -- --port 3100`, and use the LAN address in `NEXT_PUBLIC_SITE_URL`
(http://192.168.1.144:3100) so Paystack returns to it. Test card 4084 0840 8408 4081, 12/30, CVV 408, PIN 0000,
OTP 123456. This all lands in the test database. Never put a test key on the live site. Withdrawals can't be
tested until Paystack Transfers are enabled.

## Deploying

1. Get Rasheed's explicit OK.
2. **Changelog: big new features only, with Rasheed's OK first.** It's for features like Spark,
   payments/credits or the QR code, never small changes (forms, dropdowns, copy, layout, fixes).
   Only when a deploy ships a real new feature, draft an entry in chat (`## D Month YYYY: Title`,
   a few plain bullets) and wait for his OK. `npm run check:changelog` prints a reminder listing
   member-facing changes; it never blocks. The `/changelog` page rebuilds from the file on deploy.
3. Run `npm run check:changelog`, `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`.
4. `git push origin main`. 5. Confirm a new Vercel deployment for that commit becomes READY
(Vercel MCP `list_deployments`) and check the live site.

If no deployment appears within a few minutes (GitHub → Vercel occasionally misses a push),
trigger it from the same commit with Vercel MCP `create_deployment`
(`gitSource: {type: "github", org: "Meetwellhq", repo: "meetwell", ref: "main", sha: <full sha>}`,
`target: "production"`). Only do this for a deploy Rasheed already approved.

Vercel limits on the Hobby plan: one person per team; private org repos can't deploy (hence
the public repo); cron jobs run once a day; functions max ~60s; runtime logs kept 1 hour.
Vercel's MCP can add DNS records but not edit or delete them (Rasheed does those in the
dashboard).

## Accounts

All services are under company accounts owned by Rasheed, mostly via `admin@meetwell.me`:
GitHub org `Meetwellhq`, Vercel team "Meetwell", Supabase org, Resend, Zoho (super admin).
Rasheed's personal secrets (reminders job secret, keys) live in his password manager, not here.

## Database migrations

All files in `supabase/migrations/` have been run in production, in order, as of the date
above (the `add_networking_goal` one is harmless if unsure). For any new migration: write the
file, add a database test, then give Rasheed the SQL to run, and confirm from outside.

Supabase grants EXECUTE on new functions to `anon` by default, and `revoke ... from public`
does not remove that. Revoke from `anon` explicitly for anything visitors must not call.

## Open items

- **Payments are live** (22 Oct 2026): Paystack Registered Business (Meet Well Limited), live key in Vercel,
  webhook working (a real ₦2,500 purchase was confirmed by webhook, then refunded and marked `refunded`).
  Before the first mentor withdrawal: Transfers on, transfer OTP off, money in the Paystack balance.
  Refund records: set `payments.status = 'refunded'` and add a negative `credit_ledger` row (reason `refund`)
  rather than deleting real payments.

- **Event pages built** (24 Oct 2026, partners step 3; see Partners above). The partnership with ThinkUX ended (2 Dec 2026); current partner: Haut Technology.
- Talk to the first invited users; invite the next batch from /admin.
- Lawyer review of Privacy (Terms done, 28 Oct 2026).
- Optional: delete meetwell.me from ImprovMX (no longer used).
- Ideas waiting on user feedback: printable QR card, simpler onboarding, stats on each
  user's own dashboard, paid plans (e.g. Paystack).
- Optional: add `ANTHROPIC_API_KEY` in Vercel for Claude-written match reasons.
- CAC done (Meet Well Limited): LICENSE and README now name the company as copyright holder. Still to do:
  a written transfer of the code and brand from Rasheed to the company (lawyer). Paystack is upgraded.
