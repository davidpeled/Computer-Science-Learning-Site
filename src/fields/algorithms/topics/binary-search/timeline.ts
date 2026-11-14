import { createRecorder, type Timeline } from "@/visualization";
import { arrayFrame, clearMarks, markAt, type ArrayFrame } from "../../domain/array-frame";

/** 16 commits, numbered 1 to 16 and drawn left to right in time order. */
export const COMMIT_COUNT = 16;
/** The commit that introduced the bug. Everything from here on fails its tests. */
export const FIRST_BAD = 11;

/** Sorted values for the plain-array version, and the one we look for. */
export const SAMPLE = [3, 8, 12, 19, 24, 31, 40, 47, 56, 63, 71] as const;
export const TARGET = 47;

/** Line numbers in BISECT_SOURCE and SEARCH_SOURCE (source.ts). */
export const BISECT_LINES = { hi: 3, mid: 5, bad: 7, good: 9, done: 12 } as const;
export const SEARCH_LINES = { hi: 3, mid: 5, found: 6, right: 7, left: 8, missing: 10 } as const;

/**
 * Pointers that land on the same index share one label ("lo·mid"), so the
 * letters never draw on top of each other.
 */
function pointersAt(at: Record<string, number | undefined>): ArrayFrame["pointers"] {
  const byIndex = new Map<number, string[]>();
  for (const [label, index] of Object.entries(at)) {
    if (index === undefined) continue;
    byIndex.set(index, [...(byIndex.get(index) ?? []), label]);
  }
  return [...byIndex].map(([index, labels]) => ({ label: labels.join("·"), index }));
}

/**
 * `git bisect`: find the first bad commit among commits that are ordered in time.
 *
 * `range` is the set of commits that could still be the culprit. Each round tests
 * the middle one: a pass drops everything up to it, a fail drops everything after it.
 * The tested commit keeps its result color (teal passed, coral failed) for one step.
 */
export function recordBisect(count = COMMIT_COUNT, firstBad = FIRST_BAD): Timeline<ArrayFrame> {
  // Commit #1 is the known-good one, so the culprit is one of #2..#count.
  if (!Number.isInteger(firstBad) || firstBad < 2 || firstBad > count) {
    throw new RangeError(`firstBad must be a commit from 2 to ${count}, got ${firstBad}`);
  }
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(Array.from({ length: count }, (_, index) => index + 1));
  const label = (index: number) => `#${frame.items[index]!.value}`;
  const isBad = (index: number) => index + 1 >= firstBad;

  let lo = 1; // commit #1 is known good
  let hi = count - 1; // the latest commit is known bad
  let tests = 0;

  frame.range = [lo, hi];
  frame.pointers = pointersAt({ lo, hi });
  rec.step(
    frame,
    `${count} commits, oldest to newest. #1 passed its tests, but the latest, #${count}, fails. One commit in between broke it. Which one?`,
    BISECT_LINES.hi,
  );

  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    const left = hi - lo + 1;

    clearMarks(frame, []);
    markAt(frame, [mid], "focus");
    frame.range = [lo, hi];
    frame.pointers = pointersAt({ lo, mid, hi });
    rec.step(
      frame,
      `${left} commits could be the culprit. Check out the middle one, ${label(mid)}, then build it and run the tests.`,
      BISECT_LINES.mid,
    );

    tests++;
    const bad = isBad(mid);
    if (bad) hi = mid;
    else lo = mid + 1;

    clearMarks(frame, []);
    markAt(frame, [mid], bad ? "change" : "settled");
    frame.range = [lo, hi];
    frame.pointers = pointersAt({ lo, hi });
    rec.step(
      frame,
      bad
        ? `${label(mid)} fails. The bug is here or earlier, so everything after it is ruled out.`
        : `${label(mid)} passes. The bug came later, so everything up to ${label(mid)} is ruled out.`,
      bad ? BISECT_LINES.bad : BISECT_LINES.good,
    );
  }

  clearMarks(frame, []);
  markAt(frame, [lo], "settled");
  frame.range = [lo, lo];
  frame.pointers = [{ label: "first bad", index: lo }];
  rec.step(
    frame,
    `Only ${label(lo)} is left: it is the first bad commit. That took ${tests} test runs. Testing one commit after another would have taken ${firstBad - 1}, and with 1,000 commits it is 10 against up to 999.`,
    BISECT_LINES.done,
  );
  return rec.done();
}

/**
 * Classic binary search for a value in a sorted list. `range` is the part of the
 * list where the target could still be.
 */
export function recordSearch(input: readonly number[] = SAMPLE, target: number = TARGET): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);

  let lo = 0;
  let hi = input.length - 1;
  frame.range = [lo, hi];
  frame.pointers = pointersAt({ lo, hi });
  rec.step(frame, `A sorted list of ${input.length} numbers. We are looking for ${target}.`, SEARCH_LINES.hi);

  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const value = frame.items[mid]!.value;

    clearMarks(frame, []);
    markAt(frame, [mid], "focus");
    frame.range = [lo, hi];
    frame.pointers = pointersAt({ lo, mid, hi });

    if (value === target) {
      rec.step(frame, `Look at the middle: ${value}. That is ${target}.`, SEARCH_LINES.found);
      markAt(frame, [mid], "settled");
      frame.pointers = pointersAt({ found: mid });
      rec.step(frame, `Found ${target} at index ${mid}.`, SEARCH_LINES.found);
      return rec.done();
    }

    const goRight = value < target;
    rec.step(
      frame,
      `Look at the middle: ${value}. It is ${goRight ? "smaller" : "larger"} than ${target}, and the list is sorted, so ${target} can only be ${goRight ? "to the right" : "to the left"}.`,
      goRight ? SEARCH_LINES.right : SEARCH_LINES.left,
    );

    if (goRight) lo = mid + 1;
    else hi = mid - 1;

    clearMarks(frame, []);
    frame.range = [lo, hi];
    frame.pointers = lo <= hi ? pointersAt({ lo, hi }) : [];
    rec.step(
      frame,
      lo <= hi
        ? `Throw away the ${goRight ? "left" : "right"} half, ${hi - lo + 1} candidate${hi === lo ? "" : "s"} left.`
        : `Nothing is left to look at.`,
      goRight ? SEARCH_LINES.right : SEARCH_LINES.left,
    );
  }

  rec.step(frame, `${target} is not in the list. The search ends with an empty range and returns -1.`, SEARCH_LINES.missing);
  return rec.done();
}
