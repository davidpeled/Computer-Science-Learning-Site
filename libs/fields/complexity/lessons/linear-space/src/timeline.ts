import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  set: lineOf(SOURCE, "new Set"),
  has: lineOf(SOURCE, "seen.has(id)"),
  add: lineOf(SOURCE, "seen.add(id)"),
  none: lineOf(SOURCE, "return undefined"),
} as const;

/** Order ids for the first run, all different (the worst case: no early return). */
export const IDS = ["A7", "C2", "B9", "F1", "D4", "E6"] as const;
export const SIZES = [12, 24, 48] as const;

/** The most entries `seen` ever holds, found by running the same code. */
export function peakEntries(ids: readonly string[]): number {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) return seen.size;
    seen.add(id);
  }
  return seen.size;
}

export const CHART = defineChart({
  xLabel: "n (ids)",
  yLabel: "slots in the set",
  xMax: 48,
  yMax: 60,
  curves: [CLASS_CURVES.linear, CLASS_CURVES.constant, CLASS_CURVES.quadratic],
});

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["linear", "constant", "quadratic"] });
  const n = IDS.length;
  const set = (size: number, newest = false): GrowthCell[] =>
    IDS.map((id, index) => (index < size ? { label: id, mark: newest && index === size - 1 ? "change" : "accent" } : {}));

  frame.grid = { title: `n = ${n}: 0 slots`, cols: n, cells: set(0) };
  rec.step(frame, `${n} order ids. Has any id come in twice? The code remembers every id it has seen in a set. The grid is that set, empty for now.`, LINES.set);

  IDS.forEach((id, index) => {
    frame.grid = { title: `n = ${n}: ${index + 1} slot${index ? "s" : ""}`, cols: n, cells: set(index + 1, true) };
    rec.step(
      frame,
      index === 0 ? `${id} is not in the set yet, so add it: the set takes its first slot.` : `${id} is new as well: one more slot.`,
      LINES.add,
    );
  });

  frame.grid = { title: `n = ${n}: ${n} slots`, cols: n, cells: set(n) };
  frame.points.push({ id: `n${n}`, n, cost: peakEntries(IDS) });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `No repeats, so the set ends up holding all ${n} ids: one slot per item. That is the first dot.`, LINES.none);

  for (const size of SIZES) {
    const ids = Array.from({ length: size }, (_, i) => `#${i}`);
    const peak = peakEntries(ids);
    frame.grid = { title: `n = ${size}: ${peak} slots`, cols: Math.min(size, 16), cells: cells(peak, "accent") };
    frame.points.push({ id: `n${size}`, n: size, cost: peak });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(frame, `${size} different ids: ${peak} slots. Twice the ids, twice the memory.`, LINES.add);
  }

  frame.marks = { linear: "accent" };
  frame.hidden = ["constant", "quadratic"];
  rec.step(frame, `The dots lie on the n line: memory grows in step with the input. That is linear space, O(n).`, LINES.add);

  frame.marks = { linear: "accent", constant: "dim", quadratic: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Comparing every pair instead needs no set, O(1) memory, but O(n²) time. The set spends n slots to finish in one pass: memory traded for time.`,
    [LINES.has, LINES.add],
  );
  return rec.done();
}
