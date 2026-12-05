import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, curve, defineChart, growthFrame, lineOf, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  check: lineOf(SOURCE, "log.length === 0"),
  read: lineOf(SOURCE, "log[log.length - 1]"),
} as const;

/** The log sizes the lesson runs. */
export const SIZES = [4, 16, 64] as const;

/** Steps newestEntry takes on a non-empty log: one check and one read, whatever the length. */
export const STEPS = 2;

export const CHART = defineChart({
  xLabel: "n (entries in the log)",
  yLabel: "steps",
  xMax: 64,
  yMax: 12,
  curves: [curve("two", "2", "1", STEPS), CLASS_CURVES.linear],
});

/** The log as a grid: one cell per entry, with the last one marked. */
function logGrid(n: number, title: string, mark?: "focus" | "settled") {
  const grid = cells(n);
  if (mark) grid[n - 1] = { mark };
  return { title, cols: Math.min(n, 16), cells: grid };
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["two", "linear"] });

  for (const [index, n] of SIZES.entries()) {
    const id = `n${n}`;
    if (index === 0) {
      frame.grid = logGrid(n, `n = ${n}: step 1`);
      rec.step(frame, `A log with ${n} entries, oldest first. To show the newest one, first check that the log is not empty: one step.`, LINES.check);
      frame.grid = logGrid(n, `n = ${n}: step 2`, "focus");
      rec.step(
        frame,
        `Then read the slot at index length − 1. An array knows where every slot is, so this is one jump, not a walk past the others.`,
        LINES.read,
      );
      frame.grid = logGrid(n, `n = ${n}: ${STEPS} steps`, "settled");
      frame.points.push({ id, n, cost: STEPS });
      frame.marks = { [id]: "focus" };
      rec.step(frame, `Done in ${STEPS} steps. The run becomes a dot on the chart: ${n} entries, ${STEPS} steps.`, LINES.read);
      continue;
    }
    frame.grid = logGrid(n, `n = ${n}: ${STEPS} steps`, "settled");
    frame.points.push({ id, n, cost: STEPS });
    frame.marks = { [id]: "focus" };
    rec.step(
      frame,
      index === 1
        ? `${n} entries: the same check and the same single jump. Still ${STEPS} steps, so the new dot sits at the same height.`
        : `${n} entries, sixteen times the first log. Still ${STEPS} steps: the entries in between are never looked at.`,
      [LINES.check, LINES.read],
    );
  }

  frame.marks = { two: "accent" };
  frame.hidden = ["linear"];
  rec.step(frame, `The dots lie on a flat line. The cost does not depend on n at all: that is constant time, O(1).`, [LINES.check, LINES.read]);

  frame.marks = { two: "accent", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `Walking the log from the start to find its end would grow along the n line instead: 64 steps here, a million for a million entries. The jump stays at ${STEPS}.`,
    [LINES.check, LINES.read],
  );
  return rec.done();
}
