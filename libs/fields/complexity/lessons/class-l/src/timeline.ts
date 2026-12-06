import { createRecorder, type Timeline } from "@cs/visualization";
import {
  CLASS_CURVES,
  PROBLEMS,
  curve,
  defineChart,
  defineClassMap,
  growthFrame,
  lineOf,
  recordClassMap,
  type ClassMapFrame,
  type GrowthCell,
  type GrowthFrame,
} from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  loop: lineOf(SOURCE, "for (let i = 0"),
  depth: lineOf(SOURCE, "depth += text[i]"),
  end: lineOf(SOURCE, "return depth === 0;"),
} as const;

export const TEXT = "(()(()))";
export const SIZES = [16, 32, 64] as const;

/** Bits needed to store a number from 0 to n. */
export const bitsFor = (n: number) => Math.ceil(Math.log2(n + 1));

/** Scratch memory of `balanced` on a text of length n: i and depth, each at most n. */
export const memoryBits = (n: number) => 2 * bitsFor(n);

/** Runs the same scan as SOURCE and returns the depth after each character. */
export function depths(text: string): number[] {
  const out: number[] = [];
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    depth += text[i] === "(" ? 1 : -1;
    out.push(depth);
    if (depth < 0) break;
  }
  return out;
}

export const CHART = defineChart({
  xLabel: "n (characters)",
  yLabel: "bits of scratch memory",
  xMax: 64,
  yMax: 24,
  curves: [{ id: "exact", label: "2 log n + 2", terms: [{ fn: "log n", coef: 2 }, { fn: "1", coef: 2 }] }, CLASS_CURVES.logarithmic, curve("input", "n", "n", 1)],
});

/**
 * The grid is the input text, one cell per character: "focus" = the character being read, "settled" = read.
 * The chart counts scratch memory in bits, not steps.
 */
export function recordScan(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["exact", "logarithmic", "input"] });
  const n = TEXT.length;
  const grid = (upTo: number, current?: number): GrowthCell[] =>
    [...TEXT].map((ch, k) => (k === current ? { label: ch, mark: "focus" } : k < upTo ? { label: ch, mark: "settled" } : { label: ch }));

  frame.grid = { title: `Input, n = ${n}: i = 0, depth = 0`, cols: n, cells: grid(0) };
  rec.step(frame, `The input is ${n} brackets. It is read-only and does not count. What counts is scratch memory: here, just i and depth.`, LINES.loop);

  depths(TEXT).forEach((depth, i) => {
    frame.grid = { title: `Input, n = ${n}: i = ${i}, depth = ${depth}`, cols: n, cells: grid(i, i) };
    rec.step(frame, TEXT[i] === "(" ? `Read "(": one more is open, depth ${depth}.` : `Read ")": it closes one, depth ${depth}.`, LINES.depth);
  });

  frame.grid = { title: `Input, n = ${n}: depth ends at 0, balanced`, cols: n, cells: grid(n) };
  frame.points.push({ id: `n${n}`, n, cost: memoryBits(n) });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `Depth is back to 0: balanced. i and depth never exceed ${n}, so each fits in ${bitsFor(n)} bits: ${memoryBits(n)} bits of memory in all.`, LINES.end);

  for (const size of SIZES) {
    frame.grid = { title: `n = ${size}: two numbers up to ${size}`, cells: [] };
    frame.points.push({ id: `n${size}`, n: size, cost: memoryBits(size) });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(frame, `${size} characters: ${memoryBits(size)} bits. Doubling the input adds one bit to each counter.`, LINES.depth);
  }

  frame.grid = undefined;
  frame.hidden = [];
  frame.marks = { exact: "settled", logarithmic: "accent", input: "dim" };
  rec.step(frame, "The memory follows log n, while the input itself grows like n. A program that gets by on O(log n) bits of scratch memory puts its problem in L.", LINES.depth);
  return rec.done();
}

const { ureach, parens, reach, twoSat, primes, matching } = PROBLEMS;
export const MAP = defineClassMap([ureach, parens, reach, twoSat, primes, matching]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["pspace", "np", "conp", "npc"], [
    {
      show: ["p", "nl", "l", "parens"],
      marks: { l: "accent", parens: "change" },
      caption: "L: problems answered with O(log n) bits of scratch memory, enough for a constant number of counters and pointers into the input. Balanced brackets is one.",
    },
    {
      show: ["ureach"],
      marks: { l: "accent", ureach: "change" },
      caption: "So is 'is there a path from s to t' in an undirected graph. Remembering where you have been would take n bits; Reingold's algorithm (2005) gets by without.",
    },
    {
      show: ["reach", "twoSat", "primes", "matching"],
      marks: { l: "accent", nl: "focus", p: "focus" },
      caption: "With log n memory there are only polynomially many states (n^k settings of the counters), so a program in L also runs in polynomial time: L ⊆ NL ⊆ P.",
    },
    {
      marks: { l: "accent", pspace: "settled" },
      caption: "Proven: L ≠ PSPACE (the space hierarchy theorem). Open: whether L = P, that is, whether every polynomial-time problem can be squeezed into logarithmic memory.",
    },
  ]);
}
