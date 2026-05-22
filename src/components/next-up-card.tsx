import type { Event } from "@/lib/db/schema";
import { DaysCountdown } from "./days-countdown";
import { TicketsButton } from "./tickets-button";
import {
  formatCatalog,
  formatEventDate,
  formatTimeRange,
  daysUntil,
  urgencyFromDays,
} from "@/lib/utils";

type Props = { event: Event };

export function NextUpCard({ event }: Props) {
  const catalog = formatCatalog(event.catalogYear, event.catalogNumber);
  const days = event.startsAt ? daysUntil(event.startsAt) : null;
  const urgency = urgencyFromDays(days);
  const accentBorder =
    urgency === "urgent"
      ? "border-accent-pink"
      : urgency === "soon"
        ? "border-accent-green"
        : "border-fg-dim";

  return (
    <article
      className="border-b border-border px-4 sm:px-6 py-7 sm:py-9 fade-up"
      aria-labelledby={`next-${event.id}`}
    >
      <div className="flex flex-col sm:grid sm:grid-cols-[112px_minmax(0,1fr)] gap-5 sm:gap-7">
        <div className={`border-l-2 pl-4 ${accentBorder}`}>
          <DaysCountdown
            targetIso={event.startsAt?.toISOString() ?? null}
            size="lg"
          />
        </div>

        <div className="min-w-0">
          <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.24em] text-fg-dim">
            next up · {catalog}
          </div>

          <h2
            id={`next-${event.id}`}
            className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.05] mb-1"
          >
            {event.headliner}
          </h2>

          {event.subtitle && (
            <div className="text-lg sm:text-xl italic text-fg-muted tracking-[-0.01em] mb-3">
              {event.subtitle}
            </div>
          )}

          {event.startsAt && (
            <div className="mt-4 font-mono text-xs sm:text-[13px] text-fg-muted leading-[1.7] space-y-0.5">
              <div className="text-fg">
                {formatEventDate(event.startsAt)} ·{" "}
                {formatTimeRange(event.startsAt, event.endsAt)}
              </div>
              {(event.venueName || event.venueAddress) && (
                <div>
                  {event.venueName}
                  {event.venueName && event.venueAddress && " · "}
                  {event.venueAddress}
                </div>
              )}
            </div>
          )}

          <div className="mt-5 sm:mt-6">
            <TicketsButton
              url={event.ticketUrl}
              urgency={urgency}
              variant="primary"
              className="w-full sm:w-auto"
            />
          </div>
        </div>
      </div>
    </article>
  );
}
