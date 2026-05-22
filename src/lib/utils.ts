import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─────────────────────────────────────────────────────────────
// Catalog numbers — yearly-reset, zero-padded display
// ─────────────────────────────────────────────────────────────

export function formatCatalog(year: number, number: number): string {
  return `${year}-${String(number).padStart(3, "0")}`;
}

// ─────────────────────────────────────────────────────────────
// Date formatting
// ─────────────────────────────────────────────────────────────

const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const monthNames = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export function formatEventDate(date: Date): string {
  const day = dayNames[date.getDay()];
  const dayNum = date.getDate();
  const month = monthNames[date.getMonth()];
  return `${day} ${dayNum} ${month}`;
}

export function formatTimeRange(start: Date, end: Date | null): string {
  const startTime = formatTime(start);
  if (!end) return startTime;
  return `${startTime} → ${formatTime(end)}`;
}

function formatTime(date: Date): string {
  const h = String(date.getHours()).padStart(2, "0");
  const m = String(date.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

// ─────────────────────────────────────────────────────────────
// Days remaining — used by the countdown rail
// ─────────────────────────────────────────────────────────────

export function daysUntil(target: Date, from: Date = new Date()): number {
  // Strip times so "tomorrow at 1am" is still 1 day, not 0.
  const a = new Date(target.getFullYear(), target.getMonth(), target.getDate());
  const b = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const ms = a.getTime() - b.getTime();
  return Math.round(ms / 86_400_000);
}

export type Urgency = "urgent" | "soon" | "future" | "past" | "draft";

export function urgencyFromDays(days: number | null): Urgency {
  if (days === null) return "draft";
  if (days < 0) return "past";
  if (days <= 10) return "urgent";
  if (days <= 21) return "soon";
  return "future";
}
