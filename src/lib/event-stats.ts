/**
 * Event stats (20261223000000_event_stats.sql): what `event_stats()` returns and
 * how the panel on the event card words it. Pure, unit-tested.
 */

export type EventStats = {
  page_views: number;
  page_scans: number;
  card_views: number;
  card_scans: number;
  saves: number;
  signups: number;
  signups_published: number;
  speakers: number;
  speakers_with_photo: number;
  member_speakers: number;
  conversations: number;
  payments: number;
  top: { name: string; kind: "member" | "card"; opens: number; scans: number; saves: number }[];
};

const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

/** Reads the database's answer safely (counts can arrive as strings). */
export function readEventStats(raw: unknown): EventStats | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  return {
    page_views: n(r.page_views),
    page_scans: n(r.page_scans),
    card_views: n(r.card_views),
    card_scans: n(r.card_scans),
    saves: n(r.saves),
    signups: n(r.signups),
    signups_published: n(r.signups_published),
    speakers: n(r.speakers),
    speakers_with_photo: n(r.speakers_with_photo),
    member_speakers: n(r.member_speakers),
    conversations: n(r.conversations),
    payments: n(r.payments),
    top: Array.isArray(r.top)
      ? r.top.slice(0, 5).map((t: Record<string, unknown>) => ({
          name: String(t.name ?? ""),
          kind: t.kind === "member" ? "member" : "card",
          opens: n(t.opens),
          scans: n(t.scans),
          saves: n(t.saves),
        }))
      : [],
  };
}

const plural = (x: number, one: string, many = `${one}s`) => `${x.toLocaleString("en-GB")} ${x === 1 ? one : many}`;

export type StatTile = { label: string; value: number; detail: string };

/** The tiles on the panel, in order. */
export function statTiles(s: EventStats): StatTile[] {
  return [
    { label: "Event page visits", value: s.page_views + s.page_scans, detail: `${plural(s.page_scans, "from the QR code", "from the QR code")}` },
    { label: "Speaker cards opened", value: s.card_views + s.card_scans, detail: `${plural(s.card_scans, "badge scan")}` },
    { label: "Contacts saved", value: s.saves, detail: "Save contact taps on speaker cards" },
    { label: "Joined Meetwell", value: s.signups, detail: `${s.signups_published.toLocaleString("en-GB")} made their own card` },
    {
      label: "Speakers ready",
      value: s.speakers_with_photo,
      detail: s.speakers === 0 ? "No speakers yet" : `of ${plural(s.speakers, "speaker")} have a photo`,
    },
    { label: "Mentoring started", value: s.conversations, detail: "Conversations started from this page" },
  ];
}

/** "12 opens · 3 scans · 2 saves", leaving out zeros. */
export const speakerLine = (t: EventStats["top"][number]) =>
  [t.opens && plural(t.opens, "open"), t.scans && plural(t.scans, "scan"), t.saves && plural(t.saves, "save")].filter(Boolean).join(" · ");

export const hasActivity = (s: EventStats) => s.page_views + s.page_scans + s.card_views + s.card_scans + s.saves + s.signups > 0;
