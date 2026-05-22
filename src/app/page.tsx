import { Header } from "@/components/header";
import { NextUpCard } from "@/components/next-up-card";
import { EventRow } from "@/components/event-row";
import { sampleEvents } from "@/lib/sample-events";
import Link from "next/link";

export default function DashboardPage() {
  // In step 2 this becomes a DB query + the session check.
  // Sort by upcoming first; drafts at the end.
  const sorted = [...sampleEvents].sort((a, b) => {
    if (a.status === "draft" && b.status !== "draft") return 1;
    if (b.status === "draft" && a.status !== "draft") return -1;
    const at = a.startsAt?.getTime() ?? Infinity;
    const bt = b.startsAt?.getTime() ?? Infinity;
    return at - bt;
  });

  const next = sorted[0];
  const upcoming = sorted.slice(1);

  return (
    <div className="mx-auto max-w-2xl border-x border-border min-h-dvh">
      <Header unreadConsole={12} />

      <main>
        {next && <NextUpCard event={next} />}

        <section aria-labelledby="upcoming-heading">
          <div className="flex items-center justify-between px-4 sm:px-6 pt-6 pb-2">
            <h2
              id="upcoming-heading"
              className="font-mono text-[11px] uppercase tracking-[0.24em] text-fg-dim"
            >
              upcoming · {String(upcoming.length).padStart(2, "0")}
            </h2>
            <Link
              href="/events/new"
              className="inline-flex items-center justify-center min-h-[44px] px-3 py-2 border border-accent-green text-accent-green font-mono text-[11px] uppercase tracking-[0.2em] hover:bg-accent-green hover:text-canvas transition-colors"
            >
              + new event
            </Link>
          </div>

          {upcoming.map((event) => (
            <EventRow key={event.id} event={event} />
          ))}
        </section>

        <footer className="px-4 sm:px-6 py-6 mt-4 border-t border-border">
          <p className="font-mono text-[11px] text-fg-dim leading-relaxed">
            // sample data — step 1 scaffold. Run{" "}
            <span className="text-fg-muted">pnpm db:push</span> after setting{" "}
            <span className="text-fg-muted">DATABASE_URL</span> to switch to live
            events in step 2.
          </p>
        </footer>
      </main>
    </div>
  );
}
