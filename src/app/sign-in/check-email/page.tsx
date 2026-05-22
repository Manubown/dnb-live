import Link from "next/link";
import { PulseDot } from "@/components/pulse-dot";

export default function CheckEmailPage() {
  return (
    <div className="mx-auto max-w-md min-h-dvh flex flex-col px-4 sm:px-6">
      <header className="py-6 sm:py-8">
        <Link
          href="/"
          className="inline-flex items-baseline gap-3"
          aria-label="d/n/b live home"
        >
          <span className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-accent-green">
            d/n/b
          </span>
          <PulseDot className="self-center" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-fg-dim">
            live
          </span>
        </Link>
      </header>

      <main className="flex-1 flex flex-col justify-center pb-16">
        <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-accent-green mb-3">
          link sent
        </div>
        <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.1] mb-3">
          Check your inbox.
        </h1>
        <p className="text-fg-muted leading-relaxed mb-6">
          We&rsquo;ve dropped a sign-in link into your email. It&rsquo;s good for
          the next 24 hours.
        </p>
        <p className="font-mono text-[11px] text-fg-dim leading-relaxed">
          // didn&rsquo;t arrive? check spam, then try{" "}
          <Link
            href="/sign-in"
            className="text-fg-muted hover:text-accent-green transition-colors underline underline-offset-4"
          >
            again
          </Link>
          .
        </p>
      </main>
    </div>
  );
}
