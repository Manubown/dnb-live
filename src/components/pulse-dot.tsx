import { cn } from "@/lib/utils";

type Props = {
  color?: "green" | "pink" | "amber";
  size?: number;
  className?: string;
};

const colorMap = {
  green: "bg-accent-green",
  pink: "bg-accent-pink",
  amber: "bg-accent-amber",
} as const;

export function PulseDot({ color = "green", size = 6, className }: Props) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block rounded-full pulse-dot",
        colorMap[color],
        className
      )}
      style={{ width: size, height: size }}
    />
  );
}
