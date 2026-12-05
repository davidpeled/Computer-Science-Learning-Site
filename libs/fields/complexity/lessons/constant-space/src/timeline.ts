import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, curve, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  i: lineOf(SOURCE, "let i = 0"),
  j: lineOf(SOURCE, "let j ="),
  tmp: lineOf(SOURCE, "const tmp"),
  swap: [lineOf(SOURCE, "items[i] = items[j]"), lineOf(SOURCE, "items[j] = tmp")],
  move: [lineOf(SOURCE, "i++"), lineOf(SOURCE, "j--")],
} as const;

/** The first run reverses these letters; then bigger lists. */
export const SAMPLE = ["a", "b", "c", "d", "e", "f"] as const;
export const SIZES = [12, 24, 48] as const;

/** Extra slots reverseInPlace uses at its peak: i, j and tmp, for any list of 2 or more. */
export const SLOTS = 3;

export const CHART = defineChart({
  xLabel: "n (items)",
  yLabel: "extra memory slots",
  xMax: 48,
  yMax: 24,
  curves: [curve("three", "3", "1", SLOTS), CLASS_CURVES.linear],
});

/**
 * The extra memory as a grid: the three variables. Their labels are their names; the caption says
 * what they hold. A variable that does not exist yet is an empty cell.
 */
function memory(live: ("i" | "j" | "tmp")[], changed?: "i" | "j" | "tmp" | "ij"): GrowthCell[] {
  return (["i", "j", "tmp"] as const).map((name) =>
    live.includes(name)
      ? { label: name, mark: changed === name || (changed === "ij" && name !== "tmp") ? "change" : "accent" }
      : {},
  );
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["three", "linear"] });
  const items = [...SAMPLE];
  const n = items.length;
  const title = (used: number) => `n = ${n}: ${used} extra slot${used === 1 ? "" : "s"}`;

  frame.grid = { title: title(0), cols: SLOTS, cells: memory([]) };
  rec.step(frame, `Reverse the list ${items.join(" ")} without making a copy. The grid shows the extra memory the code takes, besides the list itself.`, LINES.i);

  frame.grid = { title: title(2), cols: SLOTS, cells: memory(["i", "j"], "ij") };
  rec.step(frame, `Two positions: i at the front, j at the back. Two slots of memory.`, [LINES.i, LINES.j]);

  let i = 0;
  let j = n - 1;
  while (i < j) {
    frame.grid = { title: title(SLOTS), cols: SLOTS, cells: memory(["i", "j", "tmp"], "tmp") };
    const a = items[i]!;
    const b = items[j]!;
    items[i] = b;
    items[j] = a;
    rec.step(
      frame,
      i === 0
        ? `Swap the ends: tmp holds ${a} while ${b} moves to the front. Now the list reads ${items.join(" ")}.`
        : `Swap ${a} and ${b} through the same tmp: ${items.join(" ")}.`,
      [LINES.tmp, ...LINES.swap],
    );
    i++;
    j--;
    frame.grid = { title: title(SLOTS), cols: SLOTS, cells: memory(["i", "j", "tmp"], "ij") };
    if (i < j) rec.step(frame, `Move i and j one step towards the middle. No new memory: the same three slots are reused.`, LINES.move);
  }

  frame.grid = { title: title(SLOTS), cols: SLOTS, cells: memory(["i", "j", "tmp"]) };
  frame.points.push({ id: `n${n}`, n, cost: SLOTS });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `The pointers met in the middle and the list is reversed. Peak extra memory: ${SLOTS} slots. That is the first dot.`, LINES.move);

  for (const size of SIZES) {
    frame.grid = { title: `n = ${size}: ${SLOTS} extra slots`, cols: SLOTS, cells: memory(["i", "j", "tmp"]) };
    frame.points.push({ id: `n${size}`, n: size, cost: SLOTS });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(frame, `${size} items: more swaps, but the same i, j and tmp. Still ${SLOTS} slots.`, [LINES.i, LINES.j, LINES.tmp]);
  }

  frame.marks = { three: "accent" };
  frame.hidden = ["linear"];
  rec.step(frame, `The dots lie on a flat line: the extra memory does not depend on n. That is constant space, O(1).`, [LINES.i, LINES.j, LINES.tmp]);

  frame.marks = { three: "accent", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `items.slice().reverse() would be shorter to write, but it copies the list: n slots, on the n line. In place, 48 items or 48 million, it is ${SLOTS}.`,
    [LINES.i, LINES.j, LINES.tmp],
  );
  return rec.done();
}

/** Runs the reversal and returns the result, so the test can prove the code shown really works. */
export function reverseInPlace(items: string[]): string[] {
  let i = 0;
  let j = items.length - 1;
  while (i < j) {
    const tmp = items[i]!;
    items[i] = items[j]!;
    items[j] = tmp;
    i++;
    j--;
  }
  return items;
}
