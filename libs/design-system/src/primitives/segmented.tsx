import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "../utils/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onValueChange: (value: T) => void;
  "aria-label": string;
  className?: string;
}

/**
 * A compact single-choice control (e.g. playback speed). The active segment
 * changes color instantly — it is clicked many times, so it does not slide.
 */
export function Segmented<T extends string>({
  options,
  value,
  onValueChange,
  className,
  ...aria
}: SegmentedProps<T>) {
  return (
    <ToggleGroup
      value={[value]}
      onValueChange={(next) => {
        const picked = next[0] as T | undefined;
        if (picked) onValueChange(picked);
      }}
      className={cn("inline-flex rounded-control bg-surface-sunken p-0.5", className)}
      {...aria}
    >
      {options.map((option) => (
        <Toggle
          key={option.value}
          value={option.value}
          className={cn(
            "tabular h-7 rounded-[6px] px-2.5 text-xs font-medium text-ink-muted",
            "transition-[color,background-color,transform] duration-(--duration-press) ease-out active:scale-[0.97]",
            "data-pressed:bg-surface data-pressed:text-ink data-pressed:shadow-sm",
            "hover-capable:hover:text-ink",
          )}
        >
          {option.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
