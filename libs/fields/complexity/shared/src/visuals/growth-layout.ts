/**
 * Pure geometry for the growth renderer (a chart of cost against input size, and a grid of work units).
 * Single source of truth, like the tree and graph layouts:
 *
 *  - the site's GrowthChartView and WorkGrid import it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same chart.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords). Every top-level name
 * is prefixed (GROWTH_, growth) because the kit inlines all geometry files into one scope.
 *
 * A curve is a sum of terms, each a coefficient times one of the standard growth functions
 * (`3n + 8` is `[{ fn: "n", coef: 3 }, { fn: "1", coef: 8 }]`). The chart samples it across
 * 0..xMax and clips it where it leaves the top of the plot.
 */

/** The growth functions a curve can be built from, slowest first. `log n` is log base 2. */
export const GROWTH_FNS = ["1", "log n", "n", "n log n", "n^2", "n^3", "2^n", "n!"];

export interface GrowthTerm {
  fn: string;
  coef: number;
}

export interface GrowthLayoutCurve {
  id: string;
  label: string;
  terms: GrowthTerm[];
}

export interface GrowthLayoutChart {
  xMax: number;
  yMax: number;
  curves: GrowthLayoutCurve[];
}

export interface GrowthCurvePath {
  id: string;
  label: string;
  /** SVG path data in view-box units. */
  d: string;
  /** Where the label sits, and how it is anchored ("start" right of the line's end, "middle" above its exit). */
  labelX: number;
  labelY: number;
  anchor: "start" | "middle";
}

export interface GrowthTick {
  value: number;
  at: number;
}

export interface GrowthLayout {
  width: number;
  height: number;
  /** The plot area inside the view box. */
  left: number;
  right: number;
  top: number;
  bottom: number;
  curves: GrowthCurvePath[];
  xTicks: GrowthTick[];
  yTicks: GrowthTick[];
}

/** Limits that keep a chart and its grid readable. They are enforced by the kit's validator. */
export const GROWTH_MAX_CURVES = 8;
export const GROWTH_MAX_POINTS = 12;
export const GROWTH_CURVE_LABEL_MAX = 12;
export const GROWTH_MAX_CELLS = 64;
export const GROWTH_MAX_COLS = 16;
export const GROWTH_CELL_LABEL_MAX = 4;

export const GROWTH_VIEW_W = 320;
export const GROWTH_VIEW_H = 210;
const GROWTH_PAD_LEFT = 36;
const GROWTH_PAD_RIGHT = 58;
const GROWTH_PAD_TOP = 18;
const GROWTH_PAD_BOTTOM = 30;
const GROWTH_SAMPLES = 120;
/** Vertical room one curve label needs, in view-box units. */
const GROWTH_LABEL_GAP = 11;
/** Rough width of one label character, in view-box units, to keep labels above the plot apart. */
const GROWTH_CHAR_W = 5.4;

export function growthLog2(n: number): number {
  return n <= 1 ? 0 : Math.log2(n);
}

/** n! for whole n, and a smooth curve between whole numbers so the chart can sample it. */
export function growthFactorial(n: number): number {
  if (n <= 1) return 1;
  const whole = Math.floor(n);
  let product = 1;
  for (let k = 2; k <= whole; k++) product *= k;
  return product * Math.pow(whole + 1, n - whole);
}

/** The value of one growth function at n. Throws on an unknown name. */
export function growthValue(fn: string, n: number): number {
  switch (fn) {
    case "1":
      return 1;
    case "log n":
      return growthLog2(n);
    case "n":
      return n;
    case "n log n":
      return n * growthLog2(n);
    case "n^2":
      return n * n;
    case "n^3":
      return n * n * n;
    case "2^n":
      return Math.pow(2, n);
    case "n!":
      return growthFactorial(n);
    default:
      throw new Error('Unknown growth function "' + fn + '". Use one of: ' + GROWTH_FNS.join(", ") + ".");
  }
}

/** The cost of a curve at n: the sum of its terms, never below 0. */
export function growthCost(terms: GrowthTerm[], n: number): number {
  let total = 0;
  terms.forEach(function (term) {
    total += term.coef * growthValue(term.fn, n);
  });
  return Math.max(0, total);
}

/** Up to about `count` round tick values from 0 to max (steps of 1, 2 or 5 times a power of ten). */
export function growthTicks(max: number, count: number): number[] {
  const rough = max / Math.max(1, count);
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const step = [1, 2, 5, 10].map(function (m) {
    return m * power;
  }).find(function (s) {
    return s >= rough;
  })!;
  const ticks: number[] = [];
  for (let value = 0; value <= max + step * 1e-9; value += step) ticks.push(Math.round(value * 1e6) / 1e6);
  return ticks;
}

/** View-box x of an input size. */
export function growthX(chart: GrowthLayoutChart, n: number): number {
  const width = GROWTH_VIEW_W - GROWTH_PAD_LEFT - GROWTH_PAD_RIGHT;
  return GROWTH_PAD_LEFT + (Math.min(Math.max(n, 0), chart.xMax) / chart.xMax) * width;
}

/** View-box y of a cost. Costs above yMax are pinned to the top edge of the plot. */
export function growthY(chart: GrowthLayoutChart, cost: number): number {
  const height = GROWTH_VIEW_H - GROWTH_PAD_TOP - GROWTH_PAD_BOTTOM;
  return GROWTH_VIEW_H - GROWTH_PAD_BOTTOM - (Math.min(Math.max(cost, 0), chart.yMax) / chart.yMax) * height;
}

function growthRound(value: number): string {
  return String(Math.round(value * 10) / 10);
}

/** Samples one curve into a path, ending where it leaves the top of the plot. */
function growthPath(chart: GrowthLayoutChart, curve: GrowthLayoutCurve): { d: string; endX: number; endY: number; exited: boolean } {
  const parts: string[] = [];
  let last = { n: 0, cost: growthCost(curve.terms, 0) };
  let exited = false;
  for (let i = 0; i <= GROWTH_SAMPLES; i++) {
    const n = (i / GROWTH_SAMPLES) * chart.xMax;
    const cost = growthCost(curve.terms, n);
    if (cost > chart.yMax) {
      // Find where the curve crosses yMax between the last sample and this one, and stop there.
      let lo = last.n;
      let hi = n;
      for (let k = 0; k < 30; k++) {
        const mid = (lo + hi) / 2;
        if (growthCost(curve.terms, mid) > chart.yMax) hi = mid;
        else lo = mid;
      }
      last = { n: lo, cost: chart.yMax };
      parts.push((parts.length ? "L" : "M") + growthRound(growthX(chart, lo)) + " " + growthRound(growthY(chart, chart.yMax)));
      exited = true;
      break;
    }
    last = { n: n, cost: cost };
    parts.push((parts.length ? "L" : "M") + growthRound(growthX(chart, n)) + " " + growthRound(growthY(chart, cost)));
  }
  return { d: parts.join(" "), endX: growthX(chart, last.n), endY: growthY(chart, last.cost), exited: exited };
}

/** Everything the chart draws, in view-box units (GROWTH_VIEW_W by GROWTH_VIEW_H). */
export function growthLayout(chart: GrowthLayoutChart): GrowthLayout {
  const paths = chart.curves.map(function (curve) {
    const path = growthPath(chart, curve);
    return {
      id: curve.id,
      label: curve.label,
      d: path.d,
      labelX: path.exited ? path.endX : path.endX + 5,
      labelY: path.exited ? GROWTH_PAD_TOP - 5 : path.endY + 3.5,
      anchor: (path.exited ? "middle" : "start") as "start" | "middle",
    };
  });

  // Labels at the right edge: keep them at least one line apart, nudging downwards.
  const side = paths.filter(function (p) {
    return p.anchor === "start";
  }).sort(function (a, b) {
    return a.labelY - b.labelY;
  });
  for (let i = 1; i < side.length; i++) {
    if (side[i]!.labelY - side[i - 1]!.labelY < GROWTH_LABEL_GAP) side[i]!.labelY = side[i - 1]!.labelY + GROWTH_LABEL_GAP;
  }
  // If that pushed the lowest one below the plot, slide the whole column up.
  const overflow = side.length ? side[side.length - 1]!.labelY - (GROWTH_VIEW_H - GROWTH_PAD_BOTTOM + 3.5) : 0;
  if (overflow > 0) {
    side.forEach(function (p) {
      p.labelY -= overflow;
    });
  }
  // Labels above the plot: keep them apart sideways, nudging to the right.
  const above = paths.filter(function (p) {
    return p.anchor === "middle";
  }).sort(function (a, b) {
    return a.labelX - b.labelX;
  });
  for (let i = 1; i < above.length; i++) {
    const prev = above[i - 1]!;
    const room = ((prev.label.length + above[i]!.label.length) / 2) * GROWTH_CHAR_W + 4;
    if (above[i]!.labelX - prev.labelX < room) above[i]!.labelX = prev.labelX + room;
  }

  return {
    width: GROWTH_VIEW_W,
    height: GROWTH_VIEW_H,
    left: GROWTH_PAD_LEFT,
    right: GROWTH_VIEW_W - GROWTH_PAD_RIGHT,
    top: GROWTH_PAD_TOP,
    bottom: GROWTH_VIEW_H - GROWTH_PAD_BOTTOM,
    curves: paths,
    xTicks: growthTicks(chart.xMax, 4).map(function (value) {
      return { value: value, at: growthX(chart, value) };
    }),
    yTicks: growthTicks(chart.yMax, 4).map(function (value) {
      return { value: value, at: growthY(chart, value) };
    }),
  };
}

/** Columns of the work grid: the author's choice, or a near-square grid, never more than GROWTH_MAX_COLS. */
export function growthGridCols(count: number, cols?: number): number {
  const wanted = cols === undefined ? Math.ceil(Math.sqrt(Math.max(1, count))) : cols;
  return Math.min(Math.max(1, Math.round(wanted)), GROWTH_MAX_COLS);
}

/** A tick value as short text: 1200 → "1.2k", 1000000 → "1M". */
export function growthTickText(value: number): string {
  if (value >= 1e6) return growthRound(value / 1e6) + "M";
  if (value >= 1e4) return growthRound(value / 1e3) + "k";
  return String(value);
}
