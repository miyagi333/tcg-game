import { cn } from "@/lib/utils";
import type { Accent } from "@/schemas/site";

const accentStyles: Record<Accent, { dot: string; soft: string; text: string; ring: string }> = {
  purple: {
    dot: "bg-brand-purple",
    soft: "bg-brand-purple-soft",
    text: "text-brand-purple",
    ring: "ring-brand-purple/15",
  },
  blue: {
    dot: "bg-brand-blue",
    soft: "bg-brand-blue-soft",
    text: "text-brand-blue",
    ring: "ring-brand-blue/15",
  },
  coral: {
    dot: "bg-brand-coral",
    soft: "bg-brand-coral-soft",
    text: "text-brand-coral",
    ring: "ring-brand-coral/15",
  },
};

/**
 * Small swatch that ties a card, badge or heading to one of the three brand
 * accents. `tile` renders a soft rounded square, `dot` a minimal indicator.
 */
export function AccentSwatch({
  accent,
  className,
  variant = "dot",
}: {
  accent: Accent;
  className?: string;
  variant?: "dot" | "tile";
}) {
  const style = accentStyles[accent];

  if (variant === "tile") {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] ring-1",
          style.soft,
          style.ring,
          className,
        )}
      >
        <span className={cn("size-2 rounded-full", style.dot)} />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-2 shrink-0 rounded-full", style.dot, className)}
    />
  );
}

export function accentTextClass(accent: Accent): string {
  return accentStyles[accent].text;
}
