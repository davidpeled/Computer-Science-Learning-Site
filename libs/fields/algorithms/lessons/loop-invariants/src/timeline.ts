import { createRecorder, type Timeline } from "@cs/visualization";
import { arrayFrame, clearMarks, lineOf, markAt, type ArrayFrame } from "@cs/algorithms-shared";
import { BUGGY_SOURCE, LARGEST_SOURCE, SEARCH_SOURCE } from "./source";

export const LIST = [12, 7, 19, 3, 25, 16] as const;

/** Sorted values, and a target that is not among them: the hard case is being sure of "not found". */
export const SORTED = [3, 8, 12, 19, 24, 31, 40, 47, 56, 63, 71] as const;
export const MISSING = 50;

/** The buggy loop's input: with BAD_TARGET it returns a wrong item, with LUCKY_TARGET it happens to be right. */
export const PRICES = [4, 9, 15, 21, 28, 36, 44, 52] as const;
export const BAD_TARGET = 18;
export const LUCKY_TARGET = 25;

export const LARGEST_LINES = {
  start: [lineOf(LARGEST_SOURCE, "let best"), lineOf(LARGEST_SOURCE, "let i = 1")],
  invariant: lineOf(LARGEST_SOURCE, "// Invariant"),
  compare: lineOf(LARGEST_SOURCE, "if (items[i] > best)"),
  next: lineOf(LARGEST_SOURCE, "i++"),
  done: lineOf(LARGEST_SOURCE, "return best"),
} as const;

export const SEARCH_LINES = {
  start: [lineOf(SEARCH_SOURCE, "let lo"), lineOf(SEARCH_SOURCE, "let hi")],
  mid: lineOf(SEARCH_SOURCE, "const mid"),
  found: lineOf(SEARCH_SOURCE, "=== target"),
  right: lineOf(SEARCH_SOURCE, "lo = mid + 1"),
  left: lineOf(SEARCH_SOURCE, "hi = mid - 1"),
  missing: lineOf(SEARCH_SOURCE, "return -1"),
} as const;

export const BUGGY_LINES = {
  start: [lineOf(BUGGY_SOURCE, "let lo"), lineOf(BUGGY_SOURCE, "let hi")],
  mid: lineOf(BUGGY_SOURCE, "const mid"),
  right: lineOf(BUGGY_SOURCE, "lo = mid + 1"),
  left: lineOf(BUGGY_SOURCE, "hi = mid - 1"),
  done: lineOf(BUGGY_SOURCE, "return items[lo]"),
} as const;

/** Pointers on the same index share one label ("lo·hi"), and one that has left the list is not drawn. */
function pointersAt(at: Record<string, number>, length: number): ArrayFrame["pointers"] {
  const byIndex = new Map<number, string[]>();
  for (const [label, index] of Object.entries(at)) if (index >= 0 && index < length) byIndex.set(index, [...(byIndex.get(index) ?? []), label]);
  return [...byIndex].map(([index, labels]) => ({ label: labels.join("·"), index }));
}

const indices = (from: number, to: number) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

/**
 * The largest item of a list. `range` is the part the invariant speaks about: the first i items.
 *
 * Marks: focus = the item being compared; settled = `best`.
 */
export function recordLargest(input: readonly number[] = LIST): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);
  const n = input.length;
  let best = 0; // the index of the best item, so it can be marked
  let i = 1;
  const show = (compare: boolean) => {
    clearMarks(frame, []);
    markAt(frame, [best], "settled");
    if (compare) markAt(frame, [i], "focus");
    frame.range = [0, compare ? i : i - 1];
    frame.pointers = pointersAt({ best, i }, n);
  };

  show(false);
  rec.step(frame, `Before the first round: best is ${input[0]} and i is 1. “best is the largest of the first i items” is true, because the first item is the largest of one item. The faded bars are the ones the sentence does not speak about yet.`, LARGEST_LINES.start);

  while (i < n) {
    const value = input[i]!;
    const old = input[best]!;
    const larger = value > old;
    show(true);
    rec.step(
      frame,
      larger
        ? `Look at ${value}. It is larger than ${old}, so ${old} is not the largest of the first ${i + 1}. The code has to repair that before the round ends.`
        : `Look at ${value}. It is not larger than ${old}, so ${old} is also the largest of the first ${i + 1}. Nothing to repair.`,
      LARGEST_LINES.compare,
    );
    if (larger) best = i;
    i++;
    show(false);
    rec.step(
      frame,
      `${larger ? `best becomes ${value}, and i` : "i"} moves to ${i}. The round is over and the sentence is true again: ${input[best]} is the largest of the first ${i}.`,
      larger ? [LARGEST_LINES.compare, LARGEST_LINES.next] : LARGEST_LINES.next,
    );
  }

  rec.step(frame, `The loop stops because i is ${n}, the length of the list. Put that into the sentence: ${input[best]} is the largest of the first ${n} items, and that is all of them. The code is right, and the proof never depended on which numbers were in the list.`, LARGEST_LINES.done);
  return rec.done();
}

/**
 * Binary search with its invariant on show.
 *
 * Marks: settled = before lo, proved smaller than the target; accent = after hi, proved larger; focus = the middle.
 */
export function recordSearch(input: readonly number[] = SORTED, target: number = MISSING): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);
  const n = input.length;
  let lo = 0;
  let hi = n - 1;
  const show = (mid?: number) => {
    clearMarks(frame, []);
    markAt(frame, indices(0, lo), "settled");
    markAt(frame, indices(hi + 1, n), "accent");
    if (mid !== undefined) markAt(frame, [mid], "focus");
    frame.pointers = pointersAt({ lo, ...(mid !== undefined && { mid }), hi }, n);
  };

  show();
  rec.step(frame, `We look for ${target}. Before the first round nothing is before lo and nothing is after hi, so the invariant makes no claim about any item yet. It holds for free.`, SEARCH_LINES.start);

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = input[mid]!;
    show(mid);
    if (value === target) {
      rec.step(frame, `The middle item is ${value}. That is the target, so index ${mid} is a right answer.`, SEARCH_LINES.found);
      return rec.done();
    }
    const goRight = value < target;
    rec.step(
      frame,
      `The middle item is ${value}, ${goRight ? "smaller" : "larger"} than ${target}. The list is sorted, so everything ${goRight ? "before" : "after"} it is ${goRight ? "smaller" : "larger"} too.`,
      SEARCH_LINES.mid,
    );
    const size = hi - lo + 1;
    if (goRight) lo = mid + 1;
    else hi = mid - 1;
    show();
    const left = hi - lo + 1;
    rec.step(
      frame,
      `So ${goRight ? `lo can jump past ${value}: every item before lo is still smaller than ${target}` : `hi can drop below ${value}: every item after hi is still larger than ${target}`}. The invariant survived the round, and the part in between shrank from ${size} to ${left}.`,
      goRight ? SEARCH_LINES.right : SEARCH_LINES.left,
    );
  }

  rec.step(
    frame,
    `lo has passed hi, so every item is before lo or after hi: each one is proved smaller or proved larger than ${target}. None can be ${target}, so -1 is right. We looked at a few items and know about all ${n}.`,
    SEARCH_LINES.missing,
  );
  return rec.done();
}

/** Whether firstAtLeast's invariant holds: everything before lo is smaller than target, and items[hi] is at least target. */
export const invariantHolds = (items: readonly number[], target: number, lo: number, hi: number) => items.slice(0, lo).every((item) => item < target) && items[hi]! >= target;

/**
 * firstAtLeast with an off-by-one bug, checking the invariant after every round. Stops showing rounds as soon
 * as it breaks, then jumps to what the code returns.
 *
 * Marks: settled = before lo, smaller than the target; focus = the middle; change = where the invariant broke.
 */
export function recordBuggy(input: readonly number[] = PRICES, target: number = BAD_TARGET): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);
  const n = input.length;
  const answer = input.findIndex((item) => item >= target);
  let lo = 0;
  let hi = n - 1;
  const show = (mid?: number) => {
    clearMarks(frame, []);
    markAt(frame, indices(0, lo), "settled");
    if (mid !== undefined) markAt(frame, [mid], "focus");
    frame.range = [lo, hi];
    frame.pointers = pointersAt({ lo, ...(mid !== undefined && { mid }), hi }, n);
  };

  show();
  rec.step(frame, `Find the first item that is at least ${target}. The invariant says items[hi] is at least ${target}, and at the start it is: ${input[hi]}.`, BUGGY_LINES.start);

  let broken = false;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = input[mid]!;
    const goRight = value < target;
    if (!broken) {
      show(mid);
      rec.step(frame, `The middle item is ${value}, ${goRight ? `smaller than ${target}, so the answer comes later` : `which is at least ${target}, so the answer is here or earlier`}.`, BUGGY_LINES.mid);
    }
    if (goRight) lo = mid + 1;
    else hi = mid - 1;
    if (broken) continue;
    show();
    broken = !invariantHolds(input, target, lo, hi);
    if (broken) markAt(frame, [hi], "change");
    rec.step(
      frame,
      broken
        ? `hi moves to ${input[hi]}, and the invariant breaks: ${input[hi]} is not at least ${target}. The line that just ran is the bug. It threw away ${value}, which could have been the answer, and here it was.`
        : `${goRight ? "lo" : "hi"} moves, and the invariant still holds.`,
      goRight ? BUGGY_LINES.right : BUGGY_LINES.left,
    );
  }

  const right = lo === answer;
  clearMarks(frame, []);
  markAt(frame, [answer], "settled");
  if (!right) markAt(frame, [lo], "change");
  frame.range = [0, n - 1];
  frame.pointers = pointersAt({ got: lo, ...(!right && { want: answer }) }, n);
  rec.step(
    frame,
    right
      ? `The code returns ${input[lo]}, the right answer.`
      : `The code runs on and returns ${input[lo]}, but the answer was ${input[answer]}. The wrong result shows up at the end; the invariant pointed at the line that caused it, in the round it happened. The fix is hi = mid.`,
    BUGGY_LINES.done,
  );
  return rec.done();
}
