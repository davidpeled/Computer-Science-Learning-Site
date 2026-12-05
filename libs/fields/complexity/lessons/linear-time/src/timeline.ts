import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  start: lineOf(SOURCE, "let best"),
  look: lineOf(SOURCE, "price > best"),
  done: lineOf(SOURCE, "return best"),
} as const;

/** The first run, played look by look. Prices in euros. */
export const PRICES = [12, 7, 30, 18, 25, 9] as const;
/** The sizes of the bigger runs. */
export const SIZES = [12, 24, 48] as const;

/** Looks `highest` makes: one per price, always, because the biggest price could be the last one. */
export function looks(n: number): number {
  let count = 0;
  for (let i = 0; i < n; i++) count++;
  return count;
}

export const CHART = defineChart({
  xLabel: "n (prices)",
  yLabel: "looks",
  xMax: 48,
  yMax: 60,
  curves: [CLASS_CURVES.linear, CLASS_CURVES.logarithmic, CLASS_CURVES.quadratic],
});

function priceGrid(done: number, current?: number, best?: number): GrowthCell[] {
  return PRICES.map((price, index) => ({
    label: String(price),
    ...(index === current ? { mark: "focus" as const } : index === best ? { mark: "accent" as const } : index < done ? { mark: "settled" as const } : {}),
  }));
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["linear", "logarithmic", "quadratic"] });
  const n = PRICES.length;

  frame.grid = { title: `n = ${n}: 0 looks`, cols: n, cells: priceGrid(0) };
  rec.step(frame, `${n} prices, in no particular order. Which is the highest? Nothing tells us where to look, so we start at the front.`, LINES.start);

  let best = -Infinity;
  let bestAt = -1;
  PRICES.forEach((price, index) => {
    const higher = price > best;
    if (higher) {
      best = price;
      bestAt = index;
    }
    frame.grid = { title: `n = ${n}: ${index + 1} look${index ? "s" : ""}`, cols: n, cells: priceGrid(index, index, higher ? undefined : bestAt) };
    rec.step(
      frame,
      higher ? `Look at ${price}: the highest so far.` : `Look at ${price}: lower than ${best}, so ${best} stays the best.`,
      LINES.look,
    );
  });

  frame.grid = { title: `n = ${n}: ${n} looks`, cols: n, cells: priceGrid(n, undefined, bestAt) };
  frame.points.push({ id: `n${n}`, n, cost: looks(n) });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `The highest is ${best}. It took ${n} looks, one per price: the code cannot stop early, since the last price might have been bigger.`, LINES.done);

  for (const size of SIZES) {
    frame.grid = { title: `n = ${size}: ${looks(size)} looks`, cols: Math.min(size, 16), cells: cells(size, "settled") };
    frame.points.push({ id: `n${size}`, n: size, cost: looks(size) });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(frame, `${size} prices: ${looks(size)} looks. Twice the prices, twice the looks.`, LINES.look);
  }

  frame.marks = { linear: "accent" };
  frame.hidden = ["logarithmic", "quadratic"];
  rec.step(frame, `The dots lie on a straight line through zero: the work is proportional to n. That is linear time, O(n).`, LINES.look);

  frame.marks = { linear: "accent", logarithmic: "dim", quadratic: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Below it, log n: what halving buys when the data is sorted. Above it, n²: what comparing every pair costs. Linear sits between them.`,
    LINES.look,
  );
  return rec.done();
}
