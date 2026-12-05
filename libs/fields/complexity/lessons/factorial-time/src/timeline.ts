import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  full: lineOf(SOURCE, "route.length === stops.length"),
  loop: lineOf(SOURCE, "for (const stop of stops)"),
  extend: lineOf(SOURCE, "shortest(stops, [...route, stop])"),
} as const;

/** The first run has three stops, played route by route; then bigger runs. */
export const FIRST = 3;
export const SIZES = [4, 5] as const;

const NAMES = "abcdefgh";

/** Every full route `shortest` measures, in the order it measures them. Runs the same recursion as the code. */
export function routes(n: number): string[] {
  const stops = NAMES.slice(0, n).split("");
  const out: string[] = [];
  const go = (route: string[]) => {
    if (route.length === stops.length) {
      out.push(route.join(""));
      return;
    }
    for (const stop of stops) {
      if (route.includes(stop)) continue;
      go([...route, stop]);
    }
  };
  go([]);
  return out;
}

export const CHART = defineChart({
  xLabel: "n (stops)",
  yLabel: "routes measured",
  xMax: 8,
  yMax: 140,
  curves: [CLASS_CURVES.factorial, CLASS_CURVES.exponential, CLASS_CURVES.quadratic],
});

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["factorial", "exponential", "quadratic"] });
  const all = routes(FIRST);
  const grid = (upTo: number, current?: number): GrowthCell[] =>
    all.map((route, index) => (index === current ? { label: route, mark: "focus" } : index < upTo ? { label: route, mark: "settled" } : {}));

  frame.grid = { title: `n = ${FIRST}: 0 routes`, cols: 3, cells: grid(0) };
  rec.step(
    frame,
    `Three stops, a, b and c, to visit in any order. To be sure of the shortest drive, the code tries every order: 3 choices for the first stop, then 2, then 1.`,
    LINES.loop,
  );

  all.forEach((route, index) => {
    frame.grid = { title: `n = ${FIRST}: ${index + 1} route${index ? "s" : ""}`, cols: 3, cells: grid(index, index) };
    rec.step(
      frame,
      index === 0
        ? `Start at a, then b, then c: route ${route} is complete, so measure it.`
        : index % 2 === 1
          ? `Swap the last two stops: route ${route}.`
          : `Start from ${route[0]} instead: route ${route}.`,
      index % 2 === 0 ? LINES.extend : LINES.full,
    );
  });

  frame.grid = { title: `n = ${FIRST}: ${all.length} routes`, cols: 3, cells: grid(all.length) };
  frame.points.push({ id: `n${FIRST}`, n: FIRST, cost: all.length });
  frame.marks = { [`n${FIRST}`]: "focus" };
  rec.step(frame, `${all.length} routes = 3 × 2 × 1, written 3! ("3 factorial"). That run is the first dot.`, LINES.full);

  for (const n of SIZES) {
    const count = routes(n).length;
    frame.grid =
      count <= 64
        ? { title: `n = ${n}: ${count} routes`, cols: 6, cells: cells(count, "settled", (i) => routes(n)[i]!) }
        : { title: `n = ${n}: ${count} routes, too many to draw`, cells: [] };
    frame.points.push({ id: `n${n}`, n, cost: count });
    frame.marks = { [`n${n}`]: "focus" };
    rec.step(
      frame,
      `${n} stops: ${count} routes. The new stop can go in any of ${n} places in each old route, so the count grew ${n} times.`,
      LINES.loop,
    );
  }

  frame.marks = { factorial: "accent" };
  frame.hidden = ["exponential", "quadratic"];
  rec.step(frame, `The dots follow n! = n × (n − 1) × … × 1. That is factorial time, O(n!).`, LINES.loop);

  frame.marks = { factorial: "accent", exponential: "dim", quadratic: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Even 2ⁿ falls behind: it doubles at each step, while n! multiplies by n. 10 stops make 3.6 million routes, 20 stops about 2.4 billion billion.`,
    LINES.loop,
  );
  return rec.done();
}
