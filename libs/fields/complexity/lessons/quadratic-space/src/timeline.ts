import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  table: lineOf(SOURCE, "const table"),
  row: lineOf(SOURCE, "table.push([])"),
  slot: lineOf(SOURCE, "table[from].push"),
  done: lineOf(SOURCE, "return table"),
} as const;

/** km markers of four stops along a road, for the first run. */
export const KM = [2, 5, 9, 14] as const;
export const SIZES = [6, 8, 16] as const;

/** The table the code builds, row by row. */
export function distanceTable(km: readonly number[]): number[][] {
  return km.map((from) => km.map((to) => Math.abs(to - from)));
}

export const CHART = defineChart({
  xLabel: "n (stops)",
  yLabel: "slots in the table",
  xMax: 16,
  yMax: 280,
  curves: [CLASS_CURVES.quadratic, CLASS_CURVES.linear],
});

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["quadratic", "linear"] });
  const table = distanceTable(KM);
  const n = KM.length;
  const grid = (rows: number, newest = false): GrowthCell[] =>
    table.flatMap((row, r) =>
      row.map((value): GrowthCell => (r < rows ? { label: String(value), mark: newest && r === rows - 1 ? "change" : "accent" } : {})),
    );

  frame.grid = { title: `n = ${n}: 0 slots`, cols: n, cells: grid(0) };
  rec.step(
    frame,
    `${n} stops along a road, at km ${KM.join(", ")}. A planner wants the distance between any two stops ready to look up, so the code builds a table: one row and one column per stop.`,
    LINES.table,
  );

  table.forEach((row, r) => {
    frame.grid = { title: `n = ${n}: ${(r + 1) * n} slots`, cols: n, cells: grid(r + 1, true) };
    rec.step(
      frame,
      r === 0
        ? `Row 1: the distance from the stop at km ${KM[0]} to every stop, itself included. ${n} new slots.`
        : `Row ${r + 1}, from km ${KM[r]}: ${row.join(", ")}. Another ${n} slots.`,
      [LINES.row, LINES.slot],
    );
  });

  frame.grid = { title: `n = ${n}: ${n * n} slots`, cols: n, cells: grid(n) };
  frame.points.push({ id: `n${n}`, n, cost: n * n });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `${n} rows of ${n}: ${n * n} slots. That is the first dot.`, LINES.done);

  for (const size of SIZES) {
    const slots = distanceTable(Array.from({ length: size }, (_, i) => i)).flat().length;
    frame.grid =
      slots <= 64
        ? { title: `n = ${size}: ${slots} slots`, cols: size, cells: cells(slots, "accent") }
        : { title: `n = ${size}: ${slots} slots, too many to draw`, cells: [] };
    frame.points.push({ id: `n${size}`, n: size, cost: slots });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(
      frame,
      size === 16
        ? `16 stops: ${slots} slots. Twice the stops of the last run, four times the memory.`
        : `${size} stops: ${slots} slots. Each new stop adds a row and a column.`,
      LINES.slot,
    );
  }

  frame.marks = { quadratic: "accent" };
  frame.hidden = ["linear"];
  rec.step(frame, `The dots lie on n²: a table with a slot for every pair. That is quadratic space, O(n²).`, LINES.slot);

  frame.marks = { quadratic: "accent", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Just storing the km markers takes n slots, the line below. For 100,000 stops the table needs 10 billion slots, about 80 GB of numbers, while the markers fit in under a megabyte.`,
    LINES.slot,
  );
  return rec.done();
}
