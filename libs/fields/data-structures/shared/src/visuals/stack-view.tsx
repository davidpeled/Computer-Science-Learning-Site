import { cn } from "@cs/design-system";
import { useCurrentStep, useStepTransitionMs, vizMarkFill, vizMarkText, type VizMark } from "@cs/visualization";
import { idsOf, itemsById, labelList, type LinearFrame } from "../domain/linear-frame";
import { moveStyle } from "./linear-motion";
import { PANCAKE_H, PANCAKE_W, STACK_STAGE_RATIO, STACK_TAG_W, stackLayout } from "./linear-layout";

const CAPTIONS = ["Waiting", "Stack", "Popped"] as const;

/** Renders a LinearFrame as pancakes: a waiting pile, the stack on its plate, and a popped pile. */
export function StackView({ className }: { className?: string }) {
  const { frame } = useCurrentStep<LinearFrame>();
  return <StackViewStatic frame={frame} className={className} />;
}

/**
 * Stateless view. Pancakes are positioned with transform only (percentages of their own size),
 * keyed by item id, so a pancake flies from the waiting pile onto the stack in one smooth move.
 */
export function StackViewStatic({ frame, className }: { frame: LinearFrame; className?: string }) {
  const ms = useStepTransitionMs();
  const layout = stackLayout(
    idsOf(frame.waiting),
    idsOf(frame.items),
    idsOf(frame.done),
  );
  const all = itemsById(frame);
  const move = () => moveStyle(ms);

  return (
    <div
      className={cn("relative w-full", className)}
      style={{ aspectRatio: STACK_STAGE_RATIO }}
      role="img"
      aria-label={describeStack(frame)}
    >
      {layout.plates.map((plate, index) => (
        <div key={index} aria-hidden>
          <div
            className="absolute rounded-full border border-line-strong bg-surface shadow-sm"
            style={{ left: `${plate.x}%`, top: `${plate.y}%`, width: `${plate.w}%`, height: `${plate.h}%` }}
          />
          <span
            className="absolute flex items-center justify-center text-xs font-semibold text-ink-soft"
            style={{ left: `${plate.x}%`, top: `${layout.captions[index]!.y}%`, width: `${plate.w}%`, height: `${layout.captions[index]!.h}%` }}
          >
            {CAPTIONS[index]}
          </span>
        </div>
      ))}

      {all.map((item) => {
        const place = layout.places[item.id]!;
        const mark = frame.marks[item.id];
        return (
          <div
            key={item.id}
            className="absolute top-0 left-0"
            style={{
              width: `${PANCAKE_W}%`,
              height: `${PANCAKE_H}%`,
              zIndex: place.z,
              transform: `translate(${(place.x / PANCAKE_W) * 100}%, ${(place.y / PANCAKE_H) * 100}%)`,
              ...move(),
            }}
          >
            <Pancake label={item.label} mark={mark} ms={ms} />
          </div>
        );
      })}

      {layout.top && (
        <div
          aria-hidden
          className="absolute top-0 left-0 flex items-center text-xs font-semibold whitespace-nowrap text-ink"
          style={{
            width: `${STACK_TAG_W}%`,
            height: `${PANCAKE_H}%`,
            transform: `translate(${(layout.top.x / STACK_TAG_W) * 100}%, ${(layout.top.y / PANCAKE_H) * 100}%)`,
            ...move(),
          }}
        >
          ← top
        </div>
      )}
    </div>
  );
}

function Pancake({ label, mark, ms }: { label: string; mark: VizMark | undefined; ms: number }) {
  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden rounded-full text-xs font-semibold shadow-sm sm:text-sm",
        mark ? vizMarkText[mark] : "text-ink",
        vizMarkFill[mark ?? "idle"],
      )}
      style={{ transition: `background-color ${ms}ms ease` }}
    >
      {/* A lighter top and a darker rim, so a flat pill reads as a pancake with some thickness. */}
      <span aria-hidden className="absolute inset-x-[8%] top-[10%] h-[28%] rounded-full bg-on-viz/25" />
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[34%] bg-ink/10" />
      <span className="tabular relative">{label}</span>
    </div>
  );
}

function describeStack(frame: LinearFrame) {
  return `Waiting to push: ${labelList(frame.waiting)}. Stack, bottom to top: ${labelList(frame.items)}. Popped so far: ${labelList(frame.done)}.`;
}
