import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  empty: lineOf(SOURCE, "lo > hi"),
  mid: lineOf(SOURCE, "const mid"),
  right: lineOf(SOURCE, "mid + 1, hi"),
} as const;

/** The list sizes the lesson runs. The first is played call by call. */
export const SIZES = [16, 32, 64] as const;

/**
 * The frames on the call stack at the deepest point of a search for a target bigger than every item
 * (the worst case: it never returns early). Each entry is the number of items its call still looks at.
 */
export function frames(n: number): number[] {
  const out: number[] = [];
  const go = (lo: number, hi: number): number => {
    out.push(hi - lo + 1);
    if (lo > hi) return -1;
    const mid = Math.floor((lo + hi) / 2);
    return go(mid + 1, hi); // every item is smaller than the target
  };
  go(0, n - 1);
  return out;
}

export const CHART = defineChart({
  xLabel: "n (items in the sorted list)",
  yLabel: "frames on the stack",
  xMax: 64,
  yMax: 16,
  curves: [
    { id: "exact", label: "log n + 2", terms: [{ fn: "log n", coef: 1 }, { fn: "1", coef: 2 }] },
    CLASS_CURVES.logarithmic,
    CLASS_CURVES.linear,
  ],
});

/** The call stack as a row of frames, oldest first, each labeled with how many items it still looks at. */
function stack(sizes: number[], live: number, newest?: "change" | "dim"): GrowthCell[] {
  return sizes.map((size, index) =>
    index < live ? { label: String(size), mark: index === live - 1 && newest ? newest : "accent" } : {},
  );
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["exact", "logarithmic", "linear"] });
  const [first] = SIZES;
  const run = frames(first);
  const title = (live: number, n = first) => `n = ${n}: ${live} frame${live === 1 ? "" : "s"} on the stack`;

  run.forEach((size, index) => {
    frame.grid = { title: title(index + 1), cols: 8, cells: stack(run, index + 1, "change") };
    rec.step(
      frame,
      index === 0
        ? `Search ${first} sorted numbers for one bigger than all of them. The first call gets a frame on the call stack, holding its lo, hi and mid.`
        : size === 0
          ? `This call has nothing left to look at. Every call before it is still open, waiting for its answer: ${index + 1} frames at once.`
          : `The middle is too small, so the call asks for the right half, ${size} items, and waits. A new frame goes on top of the stack.`,
      index === 0 ? LINES.mid : size === 0 ? LINES.empty : LINES.right,
    );
  });

  frame.grid = { title: title(0), cols: 8, cells: stack(run, 0) };
  frame.points.push({ id: `n${first}`, n: first, cost: run.length });
  frame.marks = { [`n${first}`]: "focus" };
  rec.step(
    frame,
    `−1 is handed back down the stack and every frame is freed. The peak was ${run.length} frames, one per halving plus the first and the empty one. That is the first dot.`,
    LINES.empty,
  );

  for (const n of SIZES.slice(1)) {
    const deep = frames(n);
    frame.grid = { title: `n = ${n}: peak ${deep.length} frames`, cols: 8, cells: stack(deep, deep.length) };
    frame.points.push({ id: `n${n}`, n, cost: deep.length });
    frame.marks = { [`n${n}`]: "focus" };
    rec.step(frame, `${n} items: ${deep.length} frames at the deepest point. Doubling the list added one frame.`, LINES.right);
  }

  frame.marks = { exact: "settled" };
  frame.hidden = ["logarithmic", "linear"];
  rec.step(frame, `The dots follow log₂ n + 2: one frame per halving, plus two.`, LINES.right);

  frame.marks = { exact: "settled", logarithmic: "accent", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Drop the constant: the stack grows as O(log n). Recursion that went one item at a time would need n frames instead, and the same search written as a loop needs O(1).`,
    LINES.right,
  );
  return rec.done();
}
