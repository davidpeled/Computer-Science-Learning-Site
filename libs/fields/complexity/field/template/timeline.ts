import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, type GrowthFrame } from "@cs/__FIELD__-shared";

/** Line numbers in SOURCE (source.ts) that steps point at. */
export const LINES = { loop: 2, work: 3 } as const;

/** The chart: axes, and the curves the lesson compares. Its shape never changes during the lesson. */
export const CHART = defineChart({
  xLabel: "n (items)",
  yLabel: "steps",
  xMax: 16,
  yMax: 32,
  curves: [CLASS_CURVES.linear],
});

/**
 * Record the lesson as a timeline: run the code on a few input sizes, fill the work grid one unit at a
 * time for the first run, and drop each finished run on the chart as a dot. Then show the class curve.
 *
 * Marks: "focus" = the unit of work happening now, "settled" = work done, "accent" = the class curve.
 */
export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["linear"] });

  frame.grid = { title: "n = 4: 0 steps", cols: 4, cells: cells(4) };
  rec.step(frame, "TODO: describe the first run in one plain sentence.", LINES.loop);

  // TODO: record the runs, then reveal the class curve.
  frame.points.push({ id: "n4", n: 4, cost: 4 });
  frame.hidden = [];
  frame.marks = { linear: "accent" };
  rec.step(frame, "TODO: the payoff, naming the class.", LINES.work);

  return rec.done();
}
