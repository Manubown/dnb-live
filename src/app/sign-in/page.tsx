import Link from "next/link";
import { signIn } from "@/auth";
import { PulseDot } from "@/components/pulse-dot";

export default function SignInPage() {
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
        <div className="mb-8">
          <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-fg-dim mb-3">
            sign in
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] leading-[1.1] mb-3">
            Drop your email.
          </h1>
          <p className="text-fg-muted leading-relaxed">
            We&rsquo;ll send you a magic link. No password, no faff.
          </p>
        </div>

        <form
          action={async (formData) => {
            "use server";
            await signIn("resend", formData);
          }}
          className="flex flex-col gap-3"
        >
          <label htmlFor="email" className="sr-only">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder="you@somewhere.com"
            className="w-full bg-surface border border-border-strong text-fg placeholder:text-fg-dim px-4 py-3.5 min-h-[48px] font-mono text-sm focus:border-accent-green focus:outline-none transition-colors"
          />
          <button
            type="submit"
            className="w-full min-h-[48px] bg-accent-green text-canvas font-mono text-xs uppercase tracking-[0.22em] font-medium hover:opacity-90 transition-opacity"
          >
            send link →
          </button>
        </form>

        <p className="mt-6 font-mono text-[11px] text-fg-dim leading-relaxed">
          // first account becomes admin automatically. After that, ask an admin
          to add you (or set <span className="text-fg-muted">ADMIN_EMAILS</span>{" "}
          in env).
        </p>
      </main>
    </div>
  );
}
