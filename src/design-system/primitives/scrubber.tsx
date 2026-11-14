import { Slider } from "@base-ui/react/slider";
import { cn } from "../utils/cn";

export interface ScrubberProps {
  value: number;
  max: number;
  onValueChange: (value: number) => void;
  "aria-label": string;
  className?: string;
}

/**
 * A timeline scrubber. Tracks the pointer 1:1 — no easing on the thumb,
 * because a dragged control must never lag behind the finger.
 */
export function Scrubber({ value, max, onValueChange, className, ...aria }: ScrubberProps) {
  return (
    <Slider.Root
      value={value}
      min={0}
      max={Math.max(max, 0)}
      step={1}
      disabled={max <= 0}
      onValueChange={(next) => onValueChange(next as number)}
      className={cn("w-full touch-none", className)}
    >
      <Slider.Control className="flex h-6 cursor-pointer items-center">
        <Slider.Track className="relative h-1 w-full rounded-pill bg-surface-sunken">
          <Slider.Indicator className="rounded-pill bg-accent" />
          <Slider.Thumb
            {...aria}
            className={cn(
              "size-3.5 rounded-pill bg-surface shadow-md outline-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
            )}
          />
        </Slider.Track>
      </Slider.Control>
    </Slider.Root>
  );
}
