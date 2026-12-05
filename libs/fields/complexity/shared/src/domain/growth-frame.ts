import type { VizMark } from "@cs/visualization";
import {
  GROWTH_CELL_LABEL_MAX,
  GROWTH_FNS,
  GROWTH_MAX_CELLS,
  GROWTH_MAX_CURVES,
  growthCost,
  growthLog2,
  type GrowthTerm,
} from "../visuals/growth-layout";

/**
 * The frame type of the Complexity field. A lesson shows two things side by side:
 *
 *  - the **work grid**: one cell per unit of work (a comparison, a call) or of memory (a variable, a stack
 *    frame, a table slot) for one run of the code, so the reader can count it, and
 *  - the **growth chart**: cost against input size. Each finished run lands on it as a dot, and the
 *    curves of the complexity classes show where the dots are heading.
 *
 * The chart's axes and curves never change during a lesson, so they are given to the renderer once
 * (`GrowthChart`); a step only says which curves are drawn and marked, which dots exist, and what the grid holds.
 */
export type GrowthFn = "1" | "log n" | "n" | "n log n" | "n^2" | "n^3" | "2^n" | "n!";

export interface GrowthCurve {
  id: string;
  /** Short text at the end of the line, such as "n²" or "4n". */
  label: string;
  /** The curve is the sum of these terms. `3n + 8` is `[{ fn: "n", coef: 3 }, { fn: "1", coef: 8 }]`. */
  terms: { fn: GrowthFn; coef: number }[];
}

export interface GrowthChart {
  /** Axis titles, such as "n (items)" and "comparisons". */
  xLabel: string;
  yLabel: string;
  xMax: number;
  yMax: number;
  curves: GrowthCurve[];
}

/** One measured run: the input size and what it cost. */
export interface GrowthPoint {
  id: string;
  n: number;
  cost: number;
}

/** One unit of work or memory in the grid. */
export interface GrowthCell {
  /** 1 to 4 characters drawn in the cell, such as an index or a subset. */
  label?: string;
  mark?: VizMark;
}

export interface GrowthGrid {
  /** What the grid shows for this run, such as "n = 8: 28 comparisons". */
  title: string;
  /** Cells per row. Leave out for a near-square grid. */
  cols?: number;
  cells: GrowthCell[];
}

export interface GrowthFrame {
  /** Marks for curves and points, by id. */
  marks: Record<string, VizMark>;
  /** Curves not drawn yet, by id. */
  hidden: string[];
  /** Finished runs, drawn as dots. */
  points: GrowthPoint[];
  /** A dashed vertical line at an input size, such as n₀ where a bound starts to hold. */
  threshold?: { n: number; label: string };
  /** The work grid for the current run. Leave out when the step has no run to show. */
  grid?: GrowthGrid;
}

export function growthFrame(init: Partial<GrowthFrame> = {}): GrowthFrame {
  return { marks: {}, hidden: [], points: [], ...init };
}

/** Builds a chart and checks it the way the kit's validator does: unique ids, known functions, sane axes. */
export function defineChart(chart: GrowthChart): GrowthChart {
  if (chart.curves.length > GROWTH_MAX_CURVES) throw new Error(`A chart has room for ${GROWTH_MAX_CURVES} curves at most.`);
  if (!(chart.xMax > 0 && chart.yMax > 0)) throw new Error("xMax and yMax must be positive.");
  const ids = new Set(chart.curves.map((curve) => curve.id));
  if (ids.size !== chart.curves.length) throw new Error("Duplicate curve id.");
  for (const curve of chart.curves) {
    for (const term of curve.terms) if (!GROWTH_FNS.includes(term.fn)) throw new Error(`Unknown growth function "${term.fn}".`);
  }
  return chart;
}

/** A curve made of one term: `curve("n2", "n²", "n^2")`, or with a coefficient: `curve("half", "½n²", "n^2", 0.5)`. */
export function curve(id: string, label: string, fn: GrowthFn, coef = 1): GrowthCurve {
  return { id, label, terms: [{ fn, coef }] };
}

/** The value of a curve at n, the same way the chart draws it. */
export function costAt(c: GrowthCurve, n: number): number {
  return growthCost(c.terms as GrowthTerm[], n);
}

/** `count` cells with the same mark (or none), and optional labels. */
export function cells(count: number, mark?: VizMark, label?: (index: number) => string): GrowthCell[] {
  if (count > GROWTH_MAX_CELLS) throw new Error(`A grid has room for ${GROWTH_MAX_CELLS} cells at most, got ${count}.`);
  return Array.from({ length: count }, (_, index) => {
    const text = label?.(index);
    if (text !== undefined && (text.length === 0 || text.length > GROWTH_CELL_LABEL_MAX)) {
      throw new Error(`A cell label must be 1 to ${GROWTH_CELL_LABEL_MAX} characters, got "${text}".`);
    }
    return { ...(text !== undefined && { label: text }), ...(mark && { mark }) };
  });
}

/** log₂ n, whole numbers only: how many times n can be halved before 1 is left. */
export function halvings(n: number): number {
  return Math.round(growthLog2(n));
}

/** A number with thousands separators, for captions: 1048576 → "1,048,576". */
export function formatCount(value: number): string {
  return Math.round(value).toLocaleString("en-US");
}

/** A sentence for screen readers: what the chart shows in this step. */
export function describeGrowth(chart: GrowthChart, frame: GrowthFrame): string {
  const shown = chart.curves.filter((c) => !frame.hidden.includes(c.id)).map((c) => c.label);
  const dots = frame.points.filter((p) => !frame.hidden.includes(p.id)).map((p) => `n = ${p.n}: ${formatCount(p.cost)}`);
  const parts = [
    `A chart of ${chart.yLabel} against ${chart.xLabel}, n up to ${chart.xMax}.`,
    shown.length ? `Curves: ${shown.join(", ")}.` : "",
    dots.length ? `Measured runs: ${dots.join("; ")}.` : "",
    frame.threshold ? `A line marks ${frame.threshold.label} at n = ${frame.threshold.n}.` : "",
    frame.grid ? `${frame.grid.title}.` : "",
  ];
  return parts.filter(Boolean).join(" ");
}
