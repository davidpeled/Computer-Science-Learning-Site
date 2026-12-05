import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, halvings, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  halve: lineOf(SOURCE, "const mid"),
  recurse: [lineOf(SOURCE, "const left"), lineOf(SOURCE, "const right")],
  merge: lineOf(SOURCE, "while (out.length"),
  move: [lineOf(SOURCE, "out.push(left"), lineOf(SOURCE, "out.push(right")],
  done: lineOf(SOURCE, "return out"),
} as const;

/** The first run, played merge by merge. */
export const SAMPLE = [38, 27, 43, 3, 9, 82, 10, 1] as const;
/** The sizes of the bigger runs. */
export const SIZES = [16, 32] as const;

/** Moves mergeSort makes (items pushed into `out`), counted by running the same code. */
export function moves(items: readonly number[]): number {
  let count = 0;
  const sort = (list: number[]): number[] => {
    if (list.length <= 1) return list;
    const mid = Math.floor(list.length / 2);
    const left = sort(list.slice(0, mid));
    const right = sort(list.slice(mid));
    const out: number[] = [];
    let i = 0;
    let j = 0;
    while (out.length < list.length) {
      count++;
      if (j >= right.length || (i < left.length && left[i]! <= right[j]!)) out.push(left[i++]!);
      else out.push(right[j++]!);
    }
    return out;
  };
  sort([...items]);
  return count;
}

/** A list of n distinct numbers in a scrambled order. */
export function scrambled(n: number): number[] {
  return Array.from({ length: n }, (_, i) => (i * 7 + 3) % n);
}

export const CHART = defineChart({
  xLabel: "n (items)",
  yLabel: "moves",
  xMax: 32,
  yMax: 180,
  curves: [CLASS_CURVES.linearithmic, CLASS_CURVES.linear, CLASS_CURVES.quadratic],
});

/**
 * The array after each level of merging: level 0 is the input, level k has sorted runs of 2^k items.
 * The recursive code does the same merges depth first; grouping them by level shows the cost.
 */
export function levels(items: readonly number[]): number[][] {
  const rows = [[...items]];
  for (let width = 1; width < items.length; width *= 2) {
    const prev = rows.at(-1)!;
    const next: number[] = [];
    for (let start = 0; start < prev.length; start += 2 * width) {
      next.push(...prev.slice(start, start + 2 * width).sort((a, b) => a - b));
    }
    rows.push(next);
  }
  return rows;
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["linearithmic", "linear", "quadratic"] });
  const n = SAMPLE.length;
  const rows = levels(SAMPLE);
  const depth = rows.length - 1;

  /** The grid: the input on top, then one row per level, filled up to `filled` cells of level `level`. */
  const grid = (level: number, filled: number, from = -1): GrowthCell[] =>
    rows.flatMap((row, r) =>
      row.map((value, index): GrowthCell => {
        if (r === 0) return { label: String(value) };
        if (r < level || (r === level && index < from)) return { label: String(value), mark: "settled" };
        if (r === level && index < filled) return { label: String(value), mark: "change" };
        return {};
      }),
    );
  let count = 0;

  frame.grid = { title: `n = ${n}: 0 moves`, cols: n, cells: grid(1, 0) };
  rec.step(
    frame,
    `${n} numbers on the top row. Merge sort halves the list until single items are left: ${depth} rounds of halving, because ${n} halves ${depth} times.`,
    [LINES.halve, ...LINES.recurse],
  );

  for (let level = 1; level <= depth; level++) {
    const width = 2 ** level;
    for (let start = 0; start < n; start += width) {
      count += width;
      frame.grid = { title: `n = ${n}: ${count} moves`, cols: n, cells: grid(level, start + width, start) };
      const run = rows[level]!.slice(start, start + width).join(", ");
      rec.step(
        frame,
        start === 0
          ? `Level ${level}: merge sorted runs of ${width / 2} into runs of ${width}. ${run}: ${width} moves, one per item.`
          : `Next merge on level ${level}: ${run}.`,
        start === 0 ? LINES.merge : LINES.move,
      );
    }
    frame.grid = { title: `n = ${n}: ${count} moves`, cols: n, cells: grid(level + 1, 0) };
    rec.step(frame, `Level ${level} is done: every one of the ${n} items moved exactly once, ${n} moves for the level.`, LINES.merge);
  }

  frame.points.push({ id: `n${n}`, n, cost: count });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `Sorted. ${depth} levels × ${n} moves = ${count} moves. That run is the first dot.`, LINES.done);

  for (const size of SIZES) {
    const cost = moves(scrambled(size));
    const levelsOf = halvings(size);
    frame.grid =
      size * levelsOf <= 64
        ? { title: `n = ${size}: ${cost} moves`, cols: size, cells: cells(size * levelsOf, "settled") }
        : { title: `n = ${size}: ${cost} moves, too many to draw`, cells: [] };
    frame.points.push({ id: `n${size}`, n: size, cost });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(frame, `${size} items: ${levelsOf} levels of ${size} moves, ${cost} in total. Doubling n doubled the work and added one level.`, LINES.merge);
  }

  frame.marks = { linearithmic: "accent" };
  frame.hidden = ["linear", "quadratic"];
  rec.step(frame, `n items moved on each of log n levels: n × log n. That is linearithmic time, O(n log n).`, LINES.merge);

  frame.marks = { linearithmic: "accent", linear: "dim", quadratic: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `It grows a little faster than n, and far slower than n². For a million items that is about 20 million moves, against a trillion steps for a quadratic sort.`,
    LINES.merge,
  );
  return rec.done();
}
