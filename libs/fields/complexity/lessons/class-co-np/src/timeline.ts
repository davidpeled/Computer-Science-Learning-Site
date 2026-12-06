import { adjacentTo, createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  loop: lineOf(SOURCE, "for (let c = 0; c < 3; c++)"),
  free: lineOf(SOURCE, ".every((n) => colorOf.get(n) !== c)"),
  set: lineOf(SOURCE, "colorOf.set(nodes[i], c)"),
  dead: lineOf(SOURCE, "return true;"),
} as const;

/** Four towns, every one joined to every other: no 3-coloring exists. */
export const K4 = defineGraph(
  [
    { id: "a", label: "A", x: 20, y: 22 },
    { id: "b", label: "B", x: 80, y: 22 },
    { id: "c", label: "C", x: 20, y: 80 },
    { id: "d", label: "D", x: 80, y: 80 },
  ],
  [
    { from: "a", to: "b" },
    { from: "a", to: "c" },
    { from: "a", to: "d" },
    { from: "b", to: "c" },
    { from: "b", to: "d" },
    { from: "c", to: "d" },
  ],
);

const NODES = ["a", "b", "c", "d"];
export const COLORS = ["red", "green", "blue"] as const;

/** Runs the same search as SOURCE and returns every dead end: the partial coloring it had when no color fit. */
export function deadEnds(): { colors: number[]; stuck: string }[] {
  const ends: { colors: number[]; stuck: string }[] = [];
  const colorOf = new Map<string, number>();
  const go = (i: number): boolean => {
    if (i === NODES.length) return false;
    const node = NODES[i]!;
    let tried = false;
    for (let c = 0; c < 3; c++) {
      if (adjacentTo(K4, node).every((n) => colorOf.get(n) !== c)) {
        tried = true;
        colorOf.set(node, c);
        if (!go(i + 1)) return false;
        colorOf.delete(node);
      }
    }
    if (!tried) ends.push({ colors: NODES.slice(0, i).map((id) => colorOf.get(id)!), stuck: node });
    return true;
  };
  go(0);
  return ends;
}

/**
 * One step per dead end of the search. Marks: "settled" = colored so far, "change" = the town no color fits,
 * "focus" = the roads that block it. Badges: the colors tried.
 */
export function recordSearch(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  rec.step(
    frame,
    "Claim: these four towns, all joined to each other, cannot be 3-colored. A coloring would refute the claim at once. To confirm it, the program has to rule out every coloring.",
    LINES.loop,
  );
  const ends = deadEnds();
  ends.forEach((end, index) => {
    const colored = NODES.slice(0, end.colors.length);
    frame.badges = Object.fromEntries(colored.map((id, k) => [id, COLORS[end.colors[k]!]!]));
    frame.marks = { ...Object.fromEntries(colored.map((id) => [id, "settled" as VizMark])), [end.stuck]: "change" };
    frame.edgeMarks = Object.fromEntries(K4.edges.filter((e) => e.from === end.stuck || e.to === end.stuck).map((e) => [edgeKey(e.from, e.to), "focus" as VizMark]));
    rec.step(
      frame,
      `Dead end ${index + 1}: ${colored.map((id, k) => `${id.toUpperCase()} ${COLORS[end.colors[k]!]}`).join(", ")}. ${end.stuck.toUpperCase()} touches all three colors. Back up and try the next color.`,
      [LINES.free, LINES.dead],
    );
  });
  frame.badges = {};
  frame.marks = Object.fromEntries(NODES.map((id) => [id, "settled" as VizMark]));
  frame.edgeMarks = {};
  rec.step(
    frame,
    `All ${ends.length} branches failed, so the claim is true. The proof was the whole search: for n towns it can take 3ⁿ steps, and no short proof of "no coloring exists" is known in general.`,
    LINES.dead,
  );
  return rec.done();
}

const { primes, factor, sat, threeCol, taut, unsat } = PROBLEMS;
export const MAP = defineClassMap([primes, factor, sat, threeCol, taut, unsat]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["pspace", "np", "sat", "threeCol"], [
    {
      marks: { np: "dim", sat: "focus", threeCol: "focus" },
      caption: "NP promises short proofs of yes: a satisfying setting for SAT, a coloring for 3-COL.",
    },
    {
      show: ["conp", "unsat", "taut"],
      marks: { conp: "accent", unsat: "change", taut: "change", sat: "focus" },
      caption: "Flip each question and you get its complement. UNSAT asks 'is this formula never true?'. A yes there is a no for SAT, and no short proof of it is known. Such problems form co-NP.",
    },
    {
      marks: { conp: "accent", taut: "change" },
      caption: "TAUT, 'is this formula true for every setting?', is co-NP-complete: the hardest problem in co-NP. A single setting that makes it false refutes it.",
    },
    {
      show: ["p", "primes", "factor"],
      marks: { conp: "accent", np: "accent", p: "settled", factor: "focus" },
      caption: "P is in both NP and co-NP, because a program that decides a problem decides its complement too. Factoring is in both: a factorization proves yes and no. Nobody knows if it is in P.",
    },
    {
      marks: { conp: "accent", np: "accent" },
      caption: "Open question: does NP = co-NP? If any NP-complete problem had short proofs of no, the two would be equal. Most researchers expect they are different.",
    },
  ]);
}
