import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  outer: lineOf(SOURCE, "let i = 0"),
  inner: lineOf(SOURCE, "let j = i + 1"),
  compare: lineOf(SOURCE, "names[i] === names[j]"),
  done: lineOf(SOURCE, "return false"),
} as const;

/** The sizes the lesson runs. The first is played comparison by comparison; the last is too big to draw. */
export const SIZES = [4, 6, 8, 16] as const;

/** Comparisons hasDuplicate makes when no name repeats: every pair once. Counted by running the loops. */
export function comparisons(n: number): number {
  let count = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) count++;
  return count;
}

export const CHART = defineChart({
  xLabel: "n (names)",
  yLabel: "comparisons",
  xMax: 16,
  yMax: 130,
  curves: [
    { id: "exact", label: "n(n−1)/2", terms: [{ fn: "n^2", coef: 0.5 }, { fn: "n", coef: -0.5 }] },
    CLASS_CURVES.quadratic,
    CLASS_CURVES.linear,
  ],
});

const LETTERS = "abcdefghijklmnop";

/** The n × n grid of pairs. Only cells right of the diagonal are compared; the rest are dimmed. */
function pairGrid(n: number, done: number, current?: number): GrowthCell[] {
  const grid: GrowthCell[] = [];
  let pair = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (j <= i) {
        grid.push({ mark: "dim" });
        continue;
      }
      const label = n <= 8 ? LETTERS[i]! + LETTERS[j]! : undefined;
      const mark = pair === current ? "focus" : pair < done ? "settled" : undefined;
      grid.push({ ...(label && { label }), ...(mark && { mark }) });
      pair++;
    }
  }
  return grid;
}

/**
 * hasDuplicate on lists with no repeated name (its worst case). The first run fills the grid one
 * comparison at a time; bigger runs are one step each; then the curves explain the dots.
 */
export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["exact", "quadratic", "linear"] });
  const [first] = SIZES;
  const total = comparisons(first);

  frame.grid = { title: `n = ${first}: 0 comparisons`, cols: first, cells: pairGrid(first, 0) };
  rec.step(
    frame,
    `Four names, a to d, all different. Does any name appear twice? The grid has a cell for every pair; only the cells right of the diagonal get compared.`,
    LINES.outer,
  );

  let pair = 0;
  for (let i = 0; i < first; i++) {
    for (let j = i + 1; j < first; j++) {
      frame.grid = { title: `n = ${first}: ${pair + 1} comparison${pair ? "s" : ""}`, cols: first, cells: pairGrid(first, pair, pair) };
      rec.step(
        frame,
        j === i + 1 && i > 0
          ? `The outer loop moves on to ${LETTERS[i]}, and the inner loop starts right after it: compare ${LETTERS[i]} with ${LETTERS[j]}.`
          : `Compare ${LETTERS[i]} with ${LETTERS[j]}: different, keep going.`,
        LINES.compare,
      );
      pair++;
    }
  }

  frame.grid = { title: `n = ${first}: ${total} comparisons`, cols: first, cells: pairGrid(first, total) };
  frame.points.push({ id: `n${first}`, n: first, cost: total });
  frame.marks = { [`n${first}`]: "focus" };
  rec.step(frame, `No pair matched, so it returns false after ${total} comparisons. That run is the first dot on the chart.`, LINES.done);

  for (const n of SIZES.slice(1)) {
    const cost = comparisons(n);
    frame.grid = n <= 8 ? { title: `n = ${n}: ${cost} comparisons`, cols: n, cells: pairGrid(n, cost) } : { title: `n = ${n}: ${cost} comparisons, too many to draw`, cells: [] };
    frame.points.push({ id: `n${n}`, n, cost });
    frame.marks = { [`n${n}`]: "focus" };
    const before = comparisons(n / 2);
    rec.step(
      frame,
      n === 16
        ? `16 names: ${cost} comparisons. Doubling the list from 8 to 16 made ${before} comparisons into ${cost}, about four times as many.`
        : `${n} names: ${cost} comparisons. Every new name has to be compared with every name already there.`,
      LINES.compare,
    );
  }

  frame.marks = { exact: "settled" };
  frame.hidden = ["quadratic", "linear"];
  rec.step(frame, `The dots sit exactly on n(n−1)/2: n names make that many pairs, and the loops visit each pair once.`, [LINES.outer, LINES.inner]);

  frame.marks = { exact: "settled", quadratic: "accent" };
  frame.hidden = ["linear"];
  rec.step(
    frame,
    `n(n−1)/2 is ½n² − ½n. Drop the ½ and the smaller −½n, and what is left is n²: hasDuplicate is O(n²), quadratic time.`,
    [LINES.outer, LINES.inner],
  );

  frame.marks = { exact: "settled", quadratic: "accent", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `A linear scan would grow along the n line instead. At 16 names the gap is already 120 against 16; at 10,000 names it is about 50 million against 10,000.`,
    [LINES.outer, LINES.inner],
  );

  return rec.done();
}
