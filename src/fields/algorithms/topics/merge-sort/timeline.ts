import { createRecorder, type Recorder, type Timeline } from "@/visualization";
import { arrayFrame, clearMarks, markAt, valuesOf, type ArrayFrame } from "../../domain/array-frame";

/** Example input shown in the lesson. Six items keep the recursion short enough to follow. */
export const SAMPLE = [6, 3, 8, 1, 7, 2] as const;

/** Line numbers in the lesson's SOURCE excerpt. */
export const LINES = { guard: 2, split: [3, 4, 5], merge: 6, copy: [10, 11], compare: 14, drain: [16, 17] } as const;

const slice = (frame: ArrayFrame, lo: number, hi: number) =>
  `[${valuesOf(frame).slice(lo, hi + 1).join(", ")}]`;

/**
 * Top-down merge sort, recorded as a timeline.
 *
 * While two halves merge, the range holds three runs side by side: the merged
 * output so far, what is left of the left half, what is left of the right half.
 * Each pick moves the smaller front item to the end of the output, so the reader
 * watches the merge happen in place.
 */
export function record(input: readonly number[] = SAMPLE): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);

  rec.step(frame, "An unsorted list. Merge sort will split it down to single items, then merge them back in order.", 1);
  sort(rec, frame, 0, frame.items.length - 1);

  frame.range = undefined;
  frame.pointers = [];
  markAt(frame, frame.items.map((_, index) => index), "settled");
  rec.step(frame, `Sorted: ${valuesOf(frame).join(", ")}.`, LINES.merge);
  return rec.done();
}

function sort(rec: Recorder<ArrayFrame>, frame: ArrayFrame, lo: number, hi: number): void {
  if (lo >= hi) return;
  const mid = Math.floor((lo + hi) / 2);

  clearMarks(frame);
  frame.pointers = [];
  frame.range = [lo, hi];
  markAt(frame, range(lo, mid), "accent");
  rec.step(frame, `Split ${slice(frame, lo, hi)} into ${slice(frame, lo, mid)} and ${slice(frame, mid + 1, hi)}.`, LINES.split);

  sort(rec, frame, lo, mid);
  sort(rec, frame, mid + 1, hi);
  merge(rec, frame, lo, mid, hi);
}

function merge(rec: Recorder<ArrayFrame>, frame: ArrayFrame, lo: number, mid: number, hi: number): void {
  clearMarks(frame);
  frame.range = [lo, hi];
  frame.pointers = [];
  markAt(frame, range(lo, mid), "accent");
  rec.step(
    frame,
    `Merge the sorted ${slice(frame, lo, mid)} and ${slice(frame, mid + 1, hi)}. Each half is sorted, so only the fronts matter.`,
    LINES.merge,
  );

  let done = 0; // items already merged into the output, at the start of the range
  let left = mid - lo + 1; // items left in the left half
  let right = hi - mid; // items left in the right half

  while (left > 0 && right > 0) {
    const leftAt = lo + done;
    const rightAt = lo + done + left;
    const a = frame.items[leftAt]!.value;
    const b = frame.items[rightAt]!.value;

    clearMarks(frame);
    markAt(frame, range(lo, lo + done - 1), "change");
    markAt(frame, [leftAt, rightAt], "focus");
    frame.pointers = [
      { label: "i", index: leftAt },
      { label: "j", index: rightAt },
    ];
    rec.step(frame, `Compare the fronts: ${a} and ${b}.`, LINES.compare);

    const takeLeft = a <= b;
    if (!takeLeft) {
      const [item] = frame.items.splice(rightAt, 1);
      frame.items.splice(leftAt, 0, item!);
      right--;
    } else {
      left--;
    }
    done++;

    clearMarks(frame);
    markAt(frame, range(lo, lo + done - 1), "change");
    frame.pointers = [];
    rec.step(frame, `${takeLeft ? a : b} is smaller, so it goes next into the merged output.`, LINES.compare);
  }

  if (left + right > 0) {
    const side = left > 0 ? "left" : "right";
    clearMarks(frame);
    markAt(frame, range(lo, hi), "change");
    rec.step(
      frame,
      `The ${side === "left" ? "right" : "left"} half is empty, so the rest of the ${side} half follows as is.`,
      LINES.drain,
    );
  }

  clearMarks(frame);
  rec.step(frame, `Merged: ${slice(frame, lo, hi)}.`, LINES.merge);
}

function range(from: number, to: number): number[] {
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}
