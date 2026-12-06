import { createRecorder, type Timeline } from "@cs/visualization";
import {
  CLASS_CURVES,
  PROBLEMS,
  cells,
  defineChart,
  defineClassMap,
  growthFrame,
  lineOf,
  recordClassMap,
  type ClassMapFrame,
  type GrowthFrame,
} from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  char: lineOf(SOURCE, 'e.kind === "char"'),
  inner: lineOf(SOURCE, "const inner = expand(e.inner)"),
  double: lineOf(SOURCE, "return inner + inner;"),
} as const;

export type Expr = { kind: "char"; char: string } | { kind: "concat"; parts: Expr[] } | { kind: "square"; inner: Expr };

/** a squared k times: ((a²)²)…², written with k + 1 symbols. */
export function squared(k: number): Expr {
  let e: Expr = { kind: "char", char: "a" };
  for (let i = 0; i < k; i++) e = { kind: "square", inner: e };
  return e;
}

/** Runs the same expansion as SOURCE. */
export function expand(e: Expr): string {
  if (e.kind === "char") return e.char;
  if (e.kind === "concat") return e.parts.map(expand).join("");
  const inner = expand(e.inner);
  return inner + inner;
}

/** How the expression is written: "a" then one "²" per square. Its length is the input size n. */
export const written = (k: number) => "a" + "²".repeat(k);

export const SIZES = [1, 2, 3, 4, 5, 6] as const;

export const CHART = defineChart({
  xLabel: "squares in the expression",
  yLabel: "characters written out",
  xMax: 8,
  yMax: 80,
  curves: [CLASS_CURVES.exponential, CLASS_CURVES.quadratic, CLASS_CURVES.linear],
});

/** The grid shows the expansion, one cell per character. "change" = the copy made by the last square. */
export function recordExpansion(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["exponential", "quadratic", "linear"] });
  frame.grid = { title: `${written(0)}: 1 character`, cols: 1, cells: cells(1, "accent", () => "a") };
  rec.step(frame, "Start from the letter a. Every ² in the expression means 'the part before, twice in a row'. Each one adds a single symbol to what you write.", LINES.char);

  for (const k of SIZES) {
    const length = expand(squared(k)).length;
    const half = length / 2;
    frame.grid = {
      title: `${written(k)}: ${length} characters`,
      cols: Math.min(16, length),
      cells: Array.from({ length }, (_, i) => ({ label: "a", mark: i < half ? ("accent" as const) : ("change" as const) })),
    };
    frame.points.push({ id: `k${k}`, n: k, cost: length });
    frame.marks = { [`k${k}`]: "focus" };
    rec.step(
      frame,
      k === 1
        ? `${written(k)}: square it once and the text is "aa", 2 characters.`
        : `${written(k)}: one more ² copies everything again. ${k + 1} symbols to write, ${length} characters to hold.`,
      [LINES.inner, LINES.double],
    );
  }

  frame.grid = { title: "30 squares: over a billion characters, too many to draw", cells: [] };
  frame.hidden = [];
  frame.marks = { exponential: "accent", quadratic: "dim", linear: "dim" };
  rec.step(
    frame,
    "The memory follows 2ⁿ. Thirty squares, 31 symbols, expand to over a billion characters. Comparing two such expressions provably needs exponential memory: it is EXPSPACE-complete.",
    LINES.double,
  );
  return rec.done();
}

const { sat, qbf, chess, regexEq, halting } = PROBLEMS;
export const MAP = defineClassMap([sat, qbf, chess, regexEq, halting]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["exptime", "pspace", "np", "conp", "npc", "p", "nl", "l", "sat", "qbf", "chess"], [
    {
      show: ["expspace", "regexEq"],
      marks: { expspace: "accent", regexEq: "change" },
      caption: "EXPSPACE: problems a program answers with 2^(n^k) memory. Equivalence of regular expressions with squaring is EXPSPACE-complete (Meyer and Stockmeyer, 1972).",
    },
    {
      marks: { expspace: "accent", qbf: "focus", regexEq: "settled", pspace: "settled" },
      caption: "Proven: PSPACE ≠ EXPSPACE (the space hierarchy theorem). Without squaring, the same question is PSPACE-complete; squaring provably makes it harder.",
    },
    {
      marks: { expspace: "accent", exptime: "focus", chess: "focus" },
      caption: "EXPTIME ⊆ EXPSPACE, because a program can only write to as many cells as it has steps. Whether they are equal is open.",
    },
    {
      show: ["nphard", "halting"],
      marks: { expspace: "accent", nphard: "dim", halting: "focus" },
      caption: "Beyond EXPSPACE come doubly exponential classes, and eventually problems no program can decide at all, like the halting problem.",
    },
  ]);
}
