import { cn } from "@cs/design-system";
import { useCurrentStep, useStepTransitionMs, vizMarkFill } from "@cs/visualization";
import type { HeroFrame } from "./hero-timeline";

/** Bars for the hero loop. Moves with transform only, keyed by item id, so a swap is one smooth move. */
export function HeroBars({ className }: { className?: string }) {
  const { frame } = useCurrentStep<HeroFrame>();
  const ms = useStepTransitionMs();
  const count = frame.items.length;
  const max = Math.max(1, ...frame.items.map((item) => item.value));
  const indexOf = new Map(frame.items.map((item, index) => [item.id, index]));
  // Stable DOM order; position does the moving.
  const stable = [...frame.items].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  const transition = `transform ${ms}ms var(--ease-in-out), background-color ${ms}ms ease`;

  return (
    <div
      className={cn("relative", className)}
      role="img"
      aria-label={`Bars of heights ${frame.items.map((item) => item.value).join(", ")}`}
    >
      {stable.map((item) => (
        <div
          key={item.id}
          className="absolute inset-y-0 left-0 flex flex-col justify-end px-[3px] sm:px-1"
          style={{ width: `${100 / count}%`, transform: `translateX(${indexOf.get(item.id)! * 100}%)`, transition }}
        >
          <div
            className={cn("w-full rounded-t-[6px] rounded-b-[3px]", vizMarkFill[frame.marks[item.id] ?? "idle"])}
            style={{ height: `${Math.max((item.value / max) * 100, 4)}%`, transition }}
          />
          <span className="tabular mt-2 text-center text-xs font-semibold text-ink-soft">{item.value}</span>
        </div>
      ))}
    </div>
  );
}
