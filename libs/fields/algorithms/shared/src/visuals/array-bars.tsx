import type { CSSProperties } from "react";
import { cn } from "@cs/design-system";
import { useCurrentStep, useStepTransitionMs, vizMarkFill } from "@cs/visualization";
import type { ArrayFrame } from "../domain/array-frame";
import { BUBBLE_LIFT_REM, bubbleIsLifted, bubbleWidthPercent } from "./bubble-geometry";

/**
 * Renders an ArrayFrame as bars (or bubbles, when `frame.view` says so). Bars are positioned with transform only, keyed
 * by item id, so a swap is one smooth move (ease-in-out: it travels on screen)
 * rather than two bars changing height. Colors fade with plain `ease`.
 */
export function ArrayBars({ className, showValues = true }: { className?: string; showValues?: boolean }) {
  const { frame } = useCurrentStep<ArrayFrame>();
  return <ArrayBarsView frame={frame} className={className} showValues={showValues} />;
}

export interface ArrayBarsViewProps {
  frame: ArrayFrame;
  showValues?: boolean;
  className?: string;
  /** Override transition length (ms). Defaults to the playback-derived value. */
  transitionMs?: number;
}

/** Stateless view, usable outside a <VisualizerRoot> (e.g. a static figure). */
export function ArrayBarsView({ frame, showValues = true, className, transitionMs }: ArrayBarsViewProps) {
  const fromPlayback = useStepTransitionMs();
  const ms = transitionMs ?? fromPlayback;
  const count = frame.items.length;
  const max = Math.max(1, ...frame.items.map((item) => item.value));
  const indexOf = new Map(frame.items.map((item, index) => [item.id, index]));
  // Render in a stable (id) order so React never re-orders DOM nodes; position does the moving.
  const stable = [...frame.items].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
  const [rangeStart, rangeEnd] = frame.range ?? [0, count - 1];

  const bubbles = frame.view === "bubbles";
  const motion = (extra = ""): CSSProperties => ({
    transition: `transform ${ms}ms var(--ease-in-out), background-color ${ms}ms ease, opacity ${ms}ms ease${extra}`,
  });

  return (
    <div className={cn("flex h-full min-h-56 flex-col", className)} role="img" aria-label={describe(frame)}>
      <div className="relative flex-1">
        {stable.map((item) => {
          const index = indexOf.get(item.id)!;
          const outOfRange = index < rangeStart || index > rangeEnd;
          const mark = frame.marks[item.id] ?? (outOfRange ? "dim" : "idle");
          return (
            <div
              key={item.id}
              className="absolute inset-y-0 left-0 flex flex-col justify-end px-[3px] sm:px-1"
              style={{ width: `${100 / count}%`, transform: `translateX(${index * 100}%)`, ...motion() }}
            >
              {bubbles ? (
                <div className="flex flex-1 flex-col justify-end">
                  <div
                    className={cn("mx-auto aspect-square rounded-full", vizMarkFill[mark])}
                    style={{
                      width: `${bubbleWidthPercent(item.value, max)}%`,
                      // A bubble being looked at or carried floats up; the rest rest on the floor.
                      transform: bubbleIsLifted(mark) ? `translateY(-${BUBBLE_LIFT_REM}rem)` : "none",
                      ...motion(),
                    }}
                  />
                </div>
              ) : (
                <div
                  className={cn("w-full rounded-t-[6px] rounded-b-[3px]", vizMarkFill[mark])}
                  style={{ height: `${Math.max((item.value / max) * 100, 4)}%`, ...motion() }}
                />
              )}
              {showValues && (
                <span
                  className={cn(
                    "tabular mt-2 text-center text-xs font-semibold",
                    // Out of play reads quieter, but stays at text contrast (WCAG AA): a muted color, not opacity.
                    mark === "dim" ? "text-ink-muted" : "text-ink-soft",
                  )}
                  style={motion()}
                >
                  {item.value}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Pointers (i, j, lo, mid, hi…) ride under their index. */}
      <div className="relative mt-2 h-6" aria-hidden>
        {frame.pointers.map((pointer) => (
          <span
            key={pointer.label}
            className="absolute top-0 left-0 flex justify-center text-xs font-semibold text-accent-strong"
            style={{ width: `${100 / count}%`, transform: `translateX(${pointer.index * 100}%)`, ...motion() }}
          >
            {pointer.label}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Readable summary of the frame for assistive tech. */
function describe(frame: ArrayFrame) {
  const values = frame.items.map((item) => item.value).join(", ");
  const pointers = frame.pointers.map((p) => `${p.label} at position ${p.index + 1}`).join(", ");
  return `List: ${values}.${pointers ? ` ${pointers}.` : ""}`;
}
