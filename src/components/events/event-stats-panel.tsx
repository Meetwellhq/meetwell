import { ChartNoAxesColumn } from "lucide-react";
import { hasActivity, speakerLine, statTiles, type EventStats } from "@/lib/event-stats";

/** How an event is doing: on the event card, for admins and the partner's team. */
export function EventStatsPanel({ stats }: { stats: EventStats }) {
  const active = hasActivity(stats);
  return (
    <section className="flex flex-col gap-3 rounded-lg bg-surface-2 p-3 sm:p-4" aria-label="Event stats">
      <p className="flex items-center gap-2 text-sm font-medium text-ink">
        <ChartNoAxesColumn className="size-4 text-accent" aria-hidden />
        How it&apos;s going
      </p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {statTiles(stats).map((t) => (
          <li key={t.label} className="flex min-w-0 flex-col rounded-lg border border-border bg-surface px-3 py-2.5">
            <span className="text-xs text-ink-2">{t.label}</span>
            <span className="font-display text-2xl tabular-nums tracking-tight text-ink">{t.value.toLocaleString("en-GB")}</span>
            <span className="text-xs text-ink-2">{t.detail}</span>
          </li>
        ))}
      </ul>
      {stats.top.length > 0 ? (
        <div className="flex flex-col gap-1.5">
          <p className="text-xs font-medium text-ink-2">Most popular speakers</p>
          <ol className="divide-y divide-border rounded-lg border border-border bg-surface">
            {stats.top.map((t, i) => (
              <li key={`${t.kind}-${t.name}-${i}`} className="flex flex-col gap-0.5 px-3 py-2 text-sm sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
                <span className="min-w-0 truncate text-ink">
                  <span className="mr-2 tabular-nums text-ink-2">{i + 1}</span>
                  {t.name}
                </span>
                <span className="shrink-0 pl-6 text-xs text-ink-2 sm:pl-0">{speakerLine(t)}</span>
              </li>
            ))}
          </ol>
        </div>
      ) : (
        !active && (
          <p className="text-xs text-ink-2">
            Numbers show up here once people open the event page or scan a QR code. Visitors stay anonymous.
          </p>
        )
      )}
    </section>
  );
}
