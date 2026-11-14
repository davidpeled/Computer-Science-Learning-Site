import type { ComponentProps } from "react";
import { cn } from "../utils/cn";

export interface ToggleChipProps extends Omit<ComponentProps<"button">, "type" | "aria-pressed"> {
  /** Whether the chip is switched on. Reported to assistive tech as `aria-pressed`. */
  pressed: boolean;
}

/**
 * A small on/off button for picking among several options (add-ons, links in a chain). A switched-on
 * chip gets the "change" ring, the same mark the visualizations use. Colour changes instantly: chips
 * are tapped many times in a row, so nothing here animates.
 */
export function ToggleChip({ pressed, className, ...props }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "rounded-control px-3 py-1.5 text-sm font-medium outline-none ring-2 ring-inset focus-visible:outline-2 focus-visible:outline-focus",
        pressed ? "bg-surface text-ink ring-viz-change" : "bg-surface-sunken text-ink-muted ring-transparent",
        className,
      )}
      {...props}
    />
  );
}
