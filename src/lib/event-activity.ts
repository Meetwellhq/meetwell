"use server";

import { cookies } from "next/headers";
import { EVENT_COOKIE, isEventSlug } from "./events";
import { limitByClient } from "./rate-limit";
import { createClient } from "./supabase/server";

const KINDS = ["page_view", "page_scan", "card_view", "card_scan", "card_save"] as const;
export type EventActivityKind = (typeof KINDS)[number];

/**
 * Anonymous event counter (20261223000000_event_stats.sql): a visit, QR scan or
 * Save contact tap on an event page or a speaker's card. Failures are silent.
 */
export async function recordEventActivity(input: {
  event: string;
  kind: EventActivityKind;
  card?: string | null;
  cardKind?: "member" | "card" | null;
}): Promise<void> {
  if (!isEventSlug(input.event) || !KINDS.includes(input.kind)) return;
  const card = typeof input.card === "string" && /^[a-z0-9-]{1,60}$/.test(input.card) ? input.card : null;
  const cardKind = input.cardKind === "member" || input.cardKind === "card" ? input.cardKind : null;
  if (input.kind.startsWith("card_") && (!card || !cardKind)) return;
  if (!(await limitByClient(`event-activity:${input.event}`, 30, 60_000))) return;
  try {
    if (input.kind !== "card_save") {
      (await cookies()).set(EVENT_COOKIE, input.event, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 30,
        path: "/",
      });
    }
    const supabase = await createClient();
    await supabase.rpc("record_event_activity", {
      p_event_slug: input.event,
      p_kind: input.kind,
      p_card: card,
      p_card_kind: cardKind,
    });
  } catch {
    // Counting must never break the page.
  }
}
