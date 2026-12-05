import { cn } from "@cs/design-system";
import { useCurrentStep, useStepTransitionMs, vizMarkFill, vizMarkText, type VizMark } from "@cs/visualization";
import { idsOf, itemsById, labelList, type LinearFrame } from "../domain/linear-frame";
import { moveStyle } from "./linear-motion";
import { PERSON_H, PERSON_W, QUEUE_STAGE_RATIO, QUEUE_TAG_H, queueLayout } from "./linear-layout";

/** Renders a LinearFrame as a line of people waiting at a counter. New people walk in from the right, served people leave through the counter on the left. */
export function QueueView({ className }: { className?: string }) {
  const { frame } = useCurrentStep<LinearFrame>();
  return <QueueViewStatic frame={frame} className={className} />;
}

/**
 * Stateless view. People are positioned with transform only (percentages of their own size),
 * keyed by item id, so a person walks along the floor and the line closes the gap in one move.
 * The stage clips what is outside it: that is how arrivals and departures happen off screen.
 */
export function QueueViewStatic({ frame, className }: { frame: LinearFrame; className?: string }) {
  const ms = useStepTransitionMs();
  const layout = queueLayout(
    idsOf(frame.waiting),
    idsOf(frame.items),
    idsOf(frame.done),
  );
  const all = itemsById(frame);
  const move = () => moveStyle(ms);
  const single = layout.front && layout.back && layout.front.x === layout.back.x;

  return (
    <div
      className={cn("relative w-full overflow-hidden", className)}
      style={{ aspectRatio: QUEUE_STAGE_RATIO }}
      role="img"
      aria-label={describeQueue(frame)}
    >
      <div aria-hidden className="absolute inset-x-0 border-t-2 border-line-strong" style={{ top: `${layout.floorY}%` }} />
      <div
        aria-hidden
        className="absolute flex items-start justify-center rounded-t-control border-2 border-b-0 border-line-strong bg-surface pt-1 text-[0.625rem] font-semibold text-ink-soft sm:text-xs"
        style={{ left: `${layout.counter.x}%`, top: `${layout.counter.y}%`, width: `${layout.counter.w}%`, height: `${layout.counter.h}%` }}
      >
        Counter
      </div>

      {all.map((item) => {
        const place = layout.places[item.id]!;
        const mark = frame.marks[item.id];
        return (
          <div
            key={item.id}
            className="absolute top-0 left-0"
            style={{
              width: `${PERSON_W}%`,
              height: `${PERSON_H}%`,
              transform: `translate(${(place.x / PERSON_W) * 100}%, ${(place.y / PERSON_H) * 100}%)`,
              ...move(),
            }}
          >
            <Person label={item.label} mark={mark} ms={ms} />
          </div>
        );
      })}

      {[
        { tag: layout.front, text: single ? "front · back" : "front" },
        { tag: single ? null : layout.back, text: "back" },
      ].map(({ tag, text }) =>
        tag ? (
          <div
            key={text}
            aria-hidden
            className="absolute top-0 left-0 flex items-start justify-center text-xs font-semibold whitespace-nowrap text-ink"
            style={{
              width: `${PERSON_W}%`,
              height: `${QUEUE_TAG_H}%`,
              transform: `translate(${(tag.x / PERSON_W) * 100}%, ${(tag.y / QUEUE_TAG_H) * 100}%)`,
              ...move(),
            }}
          >
            {text}
          </div>
        ) : null,
      )}
    </div>
  );
}

/** A head over a body, both filled with the item's mark. The label sits on the body. */
function Person({ label, mark, ms }: { label: string; mark: VizMark | undefined; ms: number }) {
  const fill = vizMarkFill[mark ?? "idle"];
  const color = { transition: `background-color ${ms}ms ease` };
  return (
    <div className="flex h-full w-full flex-col items-center gap-[4%]">
      <span aria-hidden className={cn("aspect-square w-[58%] rounded-full", fill)} style={color} />
      <span
        className={cn(
          "tabular flex w-full flex-1 items-center justify-center rounded-t-[45%] rounded-b-control text-xs font-semibold sm:text-sm",
          mark ? vizMarkText[mark] : "text-ink",
          fill,
        )}
        style={color}
      >
        {label}
      </span>
    </div>
  );
}

function describeQueue(frame: LinearFrame) {
  return `Arriving: ${labelList(frame.waiting)}. Line, front to back: ${labelList(frame.items)}. Served so far: ${labelList(frame.done)}.`;
}
