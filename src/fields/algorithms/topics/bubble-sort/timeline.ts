import { createRecorder, type Timeline } from "@/visualization";
import { arrayFrame, clearMarks, markAt, swapItems, valuesOf, type ArrayFrame } from "../../domain/array-frame";

/** Example input shown in the lesson. Small enough to follow by eye. */
export const SAMPLE = [5, 2, 8, 1, 9, 3, 7] as const;

/** Line numbers in the lesson's SOURCE excerpt, so steps and code cannot drift apart silently. */
export const LINES = { pass: 2, compare: 5, swap: [6, 7], none: 5, early: 10, done: 12 } as const;

/**
 * Bubble sort, recorded as a timeline. Items are drawn as bubbles: the one being
 * carried floats up while it travels right, and the biggest bubble of each pass
 * settles at the end.
 */
export function record(input: readonly number[] = SAMPLE): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input, "bubbles");
  const n = frame.items.length;

  rec.step(frame, "Here is an unsorted row of bubbles. The size of a bubble is its value.", LINES.pass);

  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    const last = n - 1 - pass; // everything after `last` is already in its final place
    frame.range = [0, last];

    for (let i = 0; i < last; i++) {
      clearMarks(frame);
      markAt(frame, [i, i + 1], "focus");
      frame.pointers = [{ label: "i", index: i }];
      const left = frame.items[i]!.value;
      const right = frame.items[i + 1]!.value;
      rec.step(frame, `Compare ${left} and ${right}, two neighbors.`, LINES.compare);

      if (left > right) {
        swapItems(frame, i, i + 1);
        swapped = true;
        clearMarks(frame);
        markAt(frame, [i + 1], "change");
        markAt(frame, [i], "focus");
        frame.pointers = [{ label: "i", index: i + 1 }];
        rec.step(frame, `${left} is bigger, so it floats past ${right} to the right.`, LINES.swap);
      } else {
        rec.step(frame, `${left} is not bigger than ${right}, so they stay.`, LINES.none);
      }
    }

    clearMarks(frame);
    markAt(frame, [last], "settled");
    frame.pointers = [];
    rec.step(frame, `${frame.items[last]!.value} has floated to the end. It is in its final place.`, LINES.pass);

    if (!swapped) {
      frame.range = undefined;
      markAt(frame, frame.items.map((_, index) => index), "settled");
      rec.step(frame, "A whole pass made no swaps, so the row is sorted and we can stop early.", LINES.early);
      return rec.done();
    }
  }

  frame.range = undefined;
  markAt(frame, frame.items.map((_, index) => index), "settled");
  rec.step(frame, `Sorted: ${valuesOf(frame).join(", ")}.`, LINES.done);
  return rec.done();
}
