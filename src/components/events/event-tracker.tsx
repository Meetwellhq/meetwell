"use client";

import { useEffect } from "react";
import { recordEventActivity, type EventActivityKind } from "@/lib/event-activity";

type Props = { event: string; kind: EventActivityKind; card?: string; cardKind?: "member" | "card" };

/** Fire-and-forget count for an event's stats. */
export function trackEvent(p: Props) {
  void recordEventActivity({ event: p.event, kind: p.kind, card: p.card ?? null, cardKind: p.cardKind ?? null }).catch(() => {});
}

/** Counts one visit (or scan) per page per browser session. */
export function EventTracker(p: Props) {
  const { event, kind, card, cardKind } = p;
  useEffect(() => {
    const key = `event:${event}:${kind}:${card ?? ""}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage unavailable (private mode): still count it.
    }
    trackEvent({ event, kind, card, cardKind });
  }, [event, kind, card, cardKind]);
  return null;
}
