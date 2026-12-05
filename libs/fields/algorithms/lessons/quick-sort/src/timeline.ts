import { createRecorder, type Recorder, type Timeline } from "@cs/visualization";
import { arrayFrame, clearMarks, lineOf, markAt, swapItems, valuesOf, type ArrayFrame } from "@cs/algorithms-shared";
import { SOURCE } from "./source";

/** Example input shown in the lesson. Seven items: two levels of partitioning, short enough to follow. */
export const SAMPLE = [6, 3, 8, 1, 7, 2, 5] as const;

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  guard: lineOf(SOURCE, "if (lo >= hi)"),
  partition: lineOf(SOURCE, "const p = partition"),
  recurse: [lineOf(SOURCE, "quickSort(items, lo, p - 1)"), lineOf(SOURCE, "quickSort(items, p + 1, hi)")],
  pivot: [lineOf(SOURCE, "const pivot"), lineOf(SOURCE, "let i = lo")],
  compare: [lineOf(SOURCE, "for (let j"), lineOf(SOURCE, "if (items[j] < pivot)")],
  swap: [lineOf(SOURCE, "[items[i], items[j]]"), lineOf(SOURCE, "i++")],
  place: [lineOf(SOURCE, "[items[i], items[hi]]"), lineOf(SOURCE, "return i")],
} as const;

const span = (frame: ArrayFrame, lo: number, hi: number) => `[${valuesOf(frame).slice(lo, hi + 1).join(", ")}]`;

function range(from: number, to: number): number[] {
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

/**
 * Quicksort with the Lomuto partition (the last item is the pivot), recorded as a timeline.
 *
 * Colors: accent = the pivot, focus = the item `j` is comparing, change = items that just swapped,
 * settled = items in their final place. `range` dims everything outside the part being partitioned.
 * Pointers `i` and `j` are the two indexes of the partition loop.
 */
export function record(input: readonly number[] = SAMPLE): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);

  rec.step(
    frame,
    "An unsorted list. Quicksort picks one item, the pivot, and moves everything smaller than it to its left. Then the pivot is in its final place, and each side is sorted the same way.",
    LINES.partition,
  );
  sort(rec, frame, 0, frame.items.length - 1);

  frame.range = undefined;
  frame.pointers = [];
  markAt(frame, range(0, frame.items.length - 1), "settled");
  rec.step(frame, `Sorted: ${valuesOf(frame).join(", ")}. Every item was a pivot or ended up alone, so every item is in its final place. Nothing was merged or copied: the list was sorted in place.`, LINES.recurse);
  return rec.done();
}

function sort(rec: Recorder<ArrayFrame>, frame: ArrayFrame, lo: number, hi: number): void {
  if (lo > hi) return;
  if (lo === hi) {
    clearMarks(frame);
    frame.pointers = [];
    frame.range = [lo, hi];
    markAt(frame, [lo], "settled");
    rec.step(frame, `${frame.items[lo]!.value} is alone in its part. One item is already sorted, and it is in its final place.`, LINES.guard);
    return;
  }
  const p = partition(rec, frame, lo, hi);
  sort(rec, frame, lo, p - 1);
  sort(rec, frame, p + 1, hi);
}

function partition(rec: Recorder<ArrayFrame>, frame: ArrayFrame, lo: number, hi: number): number {
  const pivot = frame.items[hi]!.value;
  let i = lo;

  clearMarks(frame);
  frame.range = [lo, hi];
  frame.pointers = [
    { label: "i", index: lo },
    { label: "j", index: lo },
  ];
  markAt(frame, [hi], "accent");
  rec.step(
    frame,
    `Partition ${span(frame, lo, hi)}. The last item, ${pivot}, is the pivot. i marks where the next item smaller than ${pivot} will go.`,
    [LINES.partition, ...LINES.pivot],
  );

  for (let j = lo; j < hi; j++) {
    const value = frame.items[j]!.value;
    clearMarks(frame);
    markAt(frame, [hi], "accent");
    markAt(frame, [j], "focus");
    frame.pointers = [
      { label: "i", index: i },
      { label: "j", index: j },
    ];
    if (value >= pivot) {
      rec.step(frame, `${value} is not smaller than ${pivot}, so it stays on the right side. Move j on.`, [...LINES.compare]);
      continue;
    }
    if (i === j) {
      clearMarks(frame);
      markAt(frame, [hi], "accent");
      markAt(frame, [j], "change");
      rec.step(frame, `${value} is smaller than ${pivot}, and it is already at i. It stays, and i moves one to the right.`, [...LINES.compare, ...LINES.swap]);
    } else {
      rec.step(frame, `${value} is smaller than ${pivot}, so it belongs on the left.`, [...LINES.compare]);
      const displaced = frame.items[i]!.value;
      swapItems(frame, i, j);
      clearMarks(frame);
      markAt(frame, [hi], "accent");
      markAt(frame, [i, j], "change");
      rec.step(frame, `Swap it with ${displaced} at i, then move i one to the right. Everything left of i is now smaller than ${pivot}.`, [...LINES.swap]);
    }
    i++;
  }

  clearMarks(frame);
  frame.pointers = [{ label: "i", index: i }];
  const displaced = frame.items[i]!.value;
  if (i !== hi) {
    swapItems(frame, i, hi);
    markAt(frame, [hi], "change");
  }
  markAt(frame, [i], "settled");
  const left = i > lo ? span(frame, lo, i - 1) : "nothing";
  const right = i < hi ? span(frame, i + 1, hi) : "nothing";
  rec.step(
    frame,
    `${i === hi ? `Every item has been compared, and i is already at the pivot, so it stays.` : `Every item has been compared, so swap the pivot with ${displaced} at slot i.`} ${pivot} is now in its final place: ${left} is on its left and ${right} on its right. Neither side will ever cross it again.`,
    [...LINES.place],
  );
  return i;
}

/** How many times the partition loop compares an item with a pivot, for any input. */
export function comparisons(input: readonly number[]): number {
  const items = [...input];
  let count = 0;
  const sort = (lo: number, hi: number): void => {
    if (lo >= hi) return;
    const pivot = items[hi]!;
    let i = lo;
    for (let j = lo; j < hi; j++) {
      count++;
      if (items[j]! < pivot) {
        [items[i], items[j]] = [items[j]!, items[i]!];
        i++;
      }
    }
    [items[i], items[hi]] = [items[hi]!, items[i]!];
    sort(lo, i - 1);
    sort(i + 1, hi);
  };
  sort(0, items.length - 1);
  return count;
}
