import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  loop: lineOf(SOURCE, "while (lo <= hi)"),
  probe: lineOf(SOURCE, "const mid"),
  right: lineOf(SOURCE, "lo = mid + 1"),
  missing: lineOf(SOURCE, "return -1"),
} as const;

/** The list sizes the lesson runs. The first is played probe by probe. */
export const SIZES = [16, 32, 64] as const;

/**
 * Runs the search for a value larger than everything in the list (its worst case: it never returns early)
 * and returns the range left before each probe, plus the probe's index.
 */
export function probes(n: number): { lo: number; hi: number; mid: number }[] {
  const out: { lo: number; hi: number; mid: number }[] = [];
  let lo = 0;
  const hi = n - 1; // never moves: the target is bigger than every item
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    out.push({ lo, hi, mid });
    lo = mid + 1; // every value is smaller than the target
  }
  return out;
}

export const CHART = defineChart({
  xLabel: "n (items in the sorted list)",
  yLabel: "probes",
  xMax: 64,
  yMax: 16,
  curves: [
    { id: "exact", label: "log n + 1", terms: [{ fn: "log n", coef: 1 }, { fn: "1", coef: 1 }] },
    CLASS_CURVES.logarithmic,
    CLASS_CURVES.linear,
  ],
});

/** The list as a grid: items outside [lo, hi] are ruled out (dim), the probe is marked. */
function listGrid(n: number, lo: number, hi: number, probe?: number): GrowthCell[] {
  return cells(n).map((cell, index) => (index === probe ? { mark: "focus" } : index < lo || index > hi ? { mark: "dim" } : cell));
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["exact", "logarithmic", "linear"] });
  const [first] = SIZES;
  const run = probes(first);

  frame.grid = { title: `n = ${first}: 0 probes`, cols: 16, cells: listGrid(first, 0, first - 1) };
  rec.step(
    frame,
    `A sorted list of ${first} numbers, and a target bigger than all of them, so the search will not get lucky. Every item could still be the one.`,
    LINES.loop,
  );

  run.forEach(({ lo, hi, mid }, index) => {
    const left = hi - lo + 1;
    frame.grid = { title: `n = ${first}: ${index + 1} probe${index ? "s" : ""}`, cols: 16, cells: listGrid(first, lo, hi, mid) };
    rec.step(
      frame,
      left === 1
        ? `One candidate left. Probe it: still too small.`
        : `${left} candidates. Probe the middle one: too small, and the list is sorted, so everything left of it is too small as well.`,
      LINES.probe,
    );
    const next = Math.min(mid + 1, first);
    frame.grid = { ...frame.grid, cells: listGrid(first, next, hi) };
    rec.step(
      frame,
      next > hi ? `Nothing is left: the target is not in the list.` : `Drop the left half. ${hi - next + 1} candidates remain, half as many as before.`,
      LINES.right,
    );
  });

  frame.points.push({ id: `n${first}`, n: first, cost: run.length });
  frame.marks = { [`n${first}`]: "focus" };
  frame.grid = { ...frame.grid!, title: `n = ${first}: ${run.length} probes` };
  rec.step(frame, `${run.length} probes for ${first} items: 16, 8, 4, 2, 1. That run is the first dot.`, LINES.missing);

  for (const n of SIZES.slice(1)) {
    const count = probes(n).length;
    frame.grid = { title: `n = ${n}: ${count} probes`, cols: 16, cells: listGrid(n, n, n - 1) };
    frame.points.push({ id: `n${n}`, n, cost: count });
    frame.marks = { [`n${n}`]: "focus" };
    rec.step(
      frame,
      `${n} items: ${count} probes. Doubling the list added one probe, because the first probe throws the extra half away.`,
      LINES.probe,
    );
  }

  frame.marks = { exact: "settled" };
  frame.hidden = ["logarithmic", "linear"];
  rec.step(frame, `The dots sit on log₂ n + 1: the number of times n can be halved before nothing is left, plus the last probe.`, LINES.probe);

  frame.marks = { exact: "settled", logarithmic: "accent", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Drop the + 1 and it is log n: logarithmic time, O(log n). Checking one item after another would climb the n line: 64 probes, against 7.`,
    LINES.probe,
  );
  return rec.done();
}
