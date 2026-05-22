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

export function EventRow({ event }: Props) {
  const catalog = formatCatalog(event.catalogYear, event.catalogNumber);
  const days = event.startsAt ? daysUntil(event.startsAt) : null;
  const urgency = urgencyFromDays(days);
  const isDraft = event.status === "draft";

  return (
    <article
      className="border-t border-border px-4 sm:px-6 py-5 sm:py-6 transition-colors hover:bg-surface-raised fade-up"
      aria-labelledby={`evt-${event.id}`}
    >
      <div className="flex flex-col sm:grid sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center gap-4 sm:gap-7">
        {/* Days + catalog on mobile sit on one line; on sm+, days is its own column */}
        <div className="flex items-center justify-between sm:block">
          <DaysCountdown
            targetIso={event.startsAt?.toISOString() ?? null}
            size="md"
          />
          <div className="sm:hidden font-mono text-[11px] uppercase tracking-[0.22em] text-fg-dim">
            {catalog}
            {isDraft && " · draft"}
          </div>
        </div>

        <div className="min-w-0">
          <div className="hidden sm:block mb-1.5 font-mono text-[11px] uppercase tracking-[0.22em] text-fg-dim">
            {catalog}
            {isDraft && " · draft"}
          </div>
          <h3
            id={`evt-${event.id}`}
            className={`text-lg sm:text-[19px] font-medium tracking-[-0.01em] leading-tight ${
              isDraft ? "text-fg-muted" : "text-fg"
            }`}
          >
            {event.headliner}
            {event.subtitle && (
              <span className="italic text-fg-muted">
                {" · "}
                {event.subtitle}
              </span>
            )}
          </h3>
          {event.startsAt && (
            <div className="mt-1.5 font-mono text-[12px] text-fg-muted leading-snug">
              {formatEventDate(event.startsAt)}{" "}
              {event.endsAt
                ? `· ${formatTimeRange(event.startsAt, event.endsAt)}`
                : ""}
              {event.venueName && ` · ${event.venueName}`}
              {event.venueAddress && !event.venueName && ` · ${event.venueAddress}`}
            </div>
          )}
          {!event.startsAt && (
            <div className="mt-1.5 font-mono text-[12px] text-fg-dim">
              venue & date tbc
            </div>
          )}
        </div>

        <div>
          {isDraft ? (
            <span className="inline-flex items-center justify-center w-full sm:w-auto border border-dashed border-border-strong text-fg-dim px-4 py-2.5 min-h-[44px] text-[11px] font-medium uppercase tracking-[0.2em] font-mono whitespace-nowrap">
              finish →
            </span>
          ) : (
            <TicketsButton
              url={event.ticketUrl}
              urgency={urgency}
              label="tickets"
              className="w-full sm:w-auto"
            />
          )}
        </div>
      </div>
    </article>
  );
}
