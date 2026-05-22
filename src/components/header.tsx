import Link from "next/link";
import { PulseDot } from "./pulse-dot";
import { ConsoleToggle } from "./console-toggle";

type Props = {
  user?: { name?: string | null; email?: string | null; role?: string } | null;
  unreadConsole?: number;
};

export function Header({ user, unreadConsole = 0 }: Props) {
  // Show a short handle: @name (lowercased) or @<first-part-of-email>
  const handle = user
    ? user.name
      ? `@${user.name.toLowerCase().replace(/\s+/g, "")}`
      : user.email
        ? `@${user.email.split("@")[0]}`
        : null
    : null;

  return (
    <header className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-border">
      <Link
        href="/"
        className="flex items-baseline gap-3 group"
        aria-label="d/n/b live home"
      >
        <span className="text-xl sm:text-2xl font-medium tracking-[-0.03em] text-accent-green">
          d/n/b
        </span>
        <PulseDot className="self-center" />
        <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.22em] text-fg-dim">
          live
        </span>
      </Link>

      <div className="flex items-center gap-4 sm:gap-5">
        <ConsoleToggle unread={unreadConsole} />
        {handle ? (
          <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em] text-fg">
            {handle}
          </span>
        ) : (
          <Link
            href="/sign-in"
            className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.18em] text-fg-muted hover:text-accent-green transition-colors"
          >
            sign in →
          </Link>
        )}
      </div>
    </header>
  );
}
