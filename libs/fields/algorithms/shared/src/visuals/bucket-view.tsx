import type { CSSProperties } from "react";
import { cn } from "@cs/design-system";
import { useCurrentStep, useStepTransitionMs, vizMarkFill, vizMarkText } from "@cs/visualization";
import type { BucketFrame } from "../domain/bucket-frame";
import { BUCKET_CHIP_H, BUCKET_CHIP_W, BUCKET_STAGE_RATIO, bucketLayout } from "./bucket-layout";

/** Renders a BucketFrame: an input row, real buckets that fill up like piles, and an output row. */
export function BucketView({ className }: { className?: string }) {
  const { frame } = useCurrentStep<BucketFrame>();
  return <BucketViewStatic frame={frame} className={className} />;
}

/**
 * Stateless view. Chips are positioned with transform only (percentages of their own size),
 * keyed by item id, so an item travels from the input row into its bucket in one smooth move.
 */
export function BucketViewStatic({ frame, className }: { frame: BucketFrame; className?: string }) {
  const ms = useStepTransitionMs();
  const all = [...frame.input, ...frame.buckets.flatMap((bucket) => bucket.items), ...frame.output];
  const layout = bucketLayout(
    frame.input.map((item) => item.id),
    frame.buckets.map((bucket) => bucket.items.map((item) => item.id)),
    frame.output.map((item) => item.id),
    all.length,
  );
  const stable = [...all].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));

  const motion = (): CSSProperties => ({
    transition: `transform ${ms}ms var(--ease-in-out), background-color ${ms}ms ease`,
  });

  return (
    <div
      className={cn("relative w-full", className)}
      style={{ aspectRatio: BUCKET_STAGE_RATIO }}
      role="img"
      aria-label={describe(frame)}
    >
      {layout.boxes.map((box, index) => (
        <div key={index} aria-hidden>
          <div
            className="absolute rounded-control border-x-2 border-b-2 border-line-strong bg-surface/60"
            style={{ left: `${box.x}%`, top: `${box.y}%`, width: `${box.w}%`, height: `${box.h}%` }}
          />
          <span
            className="tabular absolute text-center text-xs font-semibold text-ink-soft"
            style={{ left: `${box.x}%`, top: `${box.y - 7}%`, width: `${box.w}%` }}
          >
            {frame.buckets[index]!.label}
          </span>
        </div>
      ))}

      {stable.map((item) => {
        const place = layout.places[item.id]!;
        const mark = frame.marks[item.id];
        return (
          <div
            key={item.id}
            className={cn(
              "tabular absolute top-0 left-0 flex items-center justify-center rounded-control text-xs font-semibold sm:text-sm",
              mark ? vizMarkText[mark] : "text-ink",
              vizMarkFill[mark ?? "idle"],
            )}
            style={{
              width: `${BUCKET_CHIP_W}%`,
              height: `${BUCKET_CHIP_H}%`,
              transform: `translate(${(place.x / BUCKET_CHIP_W) * 100}%, ${(place.y / BUCKET_CHIP_H) * 100}%)`,
              ...motion(),
            }}
          >
            {item.value}
          </div>
        );
      })}
    </div>
  );
}

function describe(frame: BucketFrame) {
  const list = (items: { value: number }[]) => (items.length ? items.map((item) => item.value).join(", ") : "none");
  const buckets = frame.buckets.map((bucket) => `bucket ${bucket.label}: ${list(bucket.items)}`).join("; ");
  return `Waiting: ${list(frame.input)}. ${buckets}. Sorted so far: ${list(frame.output)}.`;
}
