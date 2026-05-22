"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { daysUntil, urgencyFromDays, type Urgency } from "@/lib/utils";

type Props = {
  /** ISO string — passed from server so initial paint matches server render */
  targetIso: string | null;
  size?: "lg" | "md";
  className?: string;
};

export function DaysCountdown({ targetIso, size = "md", className }: Props) {
  const target = targetIso ? new Date(targetIso) : null;

  const [days, setDays] = useState<number | null>(
    target ? daysUntil(target) : null
  );

  useEffect(() => {
    if (!target) return;
    const id = setInterval(() => {
      setDays(daysUntil(target));
    }, 60_000);
    return () => clearInterval(id);
  }, [target]);

  const urgency = urgencyFromDays(days);
  const colorClass = urgencyColorMap[urgency];

  if (days === null) {
    return (
      <div className={cn("flex flex-col", className)}>
        <div className={cn(numeralClass[size], "text-fg-dim")}>—</div>
        <div className={cn(labelClass[size], "font-mono text-fg-dim")}>tbc</div>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col", className)}>
      {size === "lg" && (
        <div
          className={cn(
            "mb-1 font-mono text-[11px] uppercase tracking-[0.22em]",
            colorClass
          )}
        >
          in
        </div>
      )}
      <div
        className={cn(numeralClass[size], colorClass, "tabular-nums")}
        aria-label={`${days} days until event`}
      >
        {String(Math.max(0, days)).padStart(2, "0")}
      </div>
      <div
        className={cn(labelClass[size], "font-mono", colorClass)}
        aria-hidden="true"
      >
        {days === 1 ? "day" : "days"}
      </div>
    </div>
  );
}

const urgencyColorMap: Record<Urgency, string> = {
  urgent: "text-accent-pink",
  soon: "text-accent-green",
  future: "text-fg",
  past: "text-fg-dim",
  draft: "text-fg-dim",
};

const numeralClass = {
  lg: "text-5xl sm:text-6xl leading-none font-medium tracking-[-0.04em]",
  md: "text-3xl sm:text-4xl leading-none font-medium tracking-[-0.03em]",
} as const;

const labelClass = {
  lg: "mt-1.5 text-[11px] uppercase tracking-[0.22em]",
  md: "mt-1 text-[10px] uppercase tracking-[0.2em]",
} as const;
