import { cn } from "@/lib/utils";
import type { Urgency } from "@/lib/utils";

type Props = {
  url: string | null;
  urgency: Urgency;
  variant?: "primary" | "ghost";
  label?: string;
  className?: string;
};

// Explicit class strings so Tailwind's JIT keeps them in the build.
const primaryColorClasses = {
  urgent:
    "border-accent-pink text-accent-pink hover:bg-accent-pink hover:text-canvas",
  soon: "border-accent-green text-accent-green hover:bg-accent-green hover:text-canvas",
  future:
    "border-accent-green text-accent-green hover:bg-accent-green hover:text-canvas",
  past: "border-border-strong text-fg-dim",
  draft: "border-dashed border-border-strong text-fg-dim",
} satisfies Record<Urgency, string>;

const ghostClasses =
  "border-border-strong text-fg-muted hover:border-accent-green hover:text-accent-green";

export function TicketsButton({
  url,
  urgency,
  variant = "ghost",
  label = "tickets",
  className,
}: Props) {
  if (!url) {
    return (
      <span
        className={cn(
          "inline-flex items-center justify-center border border-dashed",
          "border-border-strong text-fg-dim",
          "px-4 py-2.5 min-h-[44px] text-[11px] font-medium uppercase tracking-[0.2em] font-mono",
          "whitespace-nowrap select-none",
          className
        )}
      >
        tix tbc
      </span>
    );
  }

  const classes =
    variant === "primary" ? primaryColorClasses[urgency] : ghostClasses;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center border transition-colors duration-150",
        "px-4 py-2.5 min-h-[44px] text-[11px] font-medium uppercase tracking-[0.2em] font-mono",
        "whitespace-nowrap",
        classes,
        className
      )}
    >
      {label} →
    </a>
  );
}
