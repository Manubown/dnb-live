"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Props = {
  unread?: number;
  /** Override the default "auto" behaviour. In step 2 this is hydrated from user preference. */
  defaultOpen?: boolean;
};

export function ConsoleToggle({ unread = 0, defaultOpen = false }: Props) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-expanded={open}
      aria-label="Toggle activity console"
      className={cn(
        "group flex items-center gap-1.5",
        "font-mono text-[11px] sm:text-xs uppercase tracking-[0.14em]",
        "min-h-[44px] px-2 -mx-2",
        "transition-colors hover:text-accent-green",
        open ? "text-accent-green" : "text-fg-muted"
      )}
    >
      <span>///</span>
      <span className="hidden sm:inline">console</span>
      {unread > 0 && (
        <span
          className="ml-1 text-accent-green tabular-nums"
          aria-label={`${unread} new entries`}
        >
          ·{String(unread).padStart(2, "0")}
        </span>
      )}
    </button>
  );
}
