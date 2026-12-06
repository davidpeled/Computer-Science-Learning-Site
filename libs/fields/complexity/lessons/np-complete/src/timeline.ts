import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  nodes: lineOf(SOURCE, "clauses.flatMap"),
  different: lineOf(SOURCE, "const differentClauses"),
  compatible: lineOf(SOURCE, "const compatible"),
  push: lineOf(SOURCE, "roads.push([u, v])"),
  k: lineOf(SOURCE, "k: clauses.length"),
} as const;

interface Literal {
  name: string;
  negated: boolean;
}

const lit = (text: string): Literal => ({ name: text.replace("¬", ""), negated: text.startsWith("¬") });

/** (a ∨ b ∨ c) ∧ (¬a ∨ ¬b) ∧ (¬c ∨ b) */
export const CLAUSES: Literal[][] = [["a", "b", "c"], ["¬a", "¬b"], ["¬c", "b"]].map((clause) => clause.map(lit));
export const FORMULA = "(a ∨ b ∨ c) ∧ (¬a ∨ ¬b) ∧ (¬c ∨ b)";

const text = (l: Literal) => (l.negated ? "¬" : "") + l.name;

/** Where each literal's node sits: clause 1 along the top, clause 2 bottom left, clause 3 bottom right. */
const SPOTS = [
  [{ x: 25, y: 16 }, { x: 50, y: 16 }, { x: 75, y: 16 }],
  [{ x: 10, y: 62 }, { x: 28, y: 86 }],
  [{ x: 72, y: 86 }, { x: 90, y: 62 }],
];

interface Spot {
  id: string;
  clause: number;
  lit: Literal;
}

/** Runs the same reduction as SOURCE. Node ids are the literal plus its clause number, such as "nb2" for ¬b in clause 2. */
export function satToClique(clauses: Literal[][]): { nodes: Spot[]; roads: [Spot, Spot][]; k: number } {
  const nodes = clauses.flatMap((clause, i) => clause.map((l) => ({ id: `${l.negated ? "n" : ""}${l.name}${i + 1}`, clause: i, lit: l })));
  const roads: [Spot, Spot][] = [];
  for (const u of nodes) {
    for (const v of nodes) {
      const differentClauses = u.clause < v.clause;
      const compatible = !(u.lit.name === v.lit.name && u.lit.negated !== v.lit.negated);
      if (differentClauses && compatible) roads.push([u, v]);
    }
  }
  return { nodes, roads, k: clauses.length };
}

export const REDUCED = satToClique(CLAUSES);

export const GRAPH = defineGraph(
  REDUCED.nodes.map((spot) => {
    const index = CLAUSES[spot.clause]!.indexOf(spot.lit);
    return { id: spot.id, label: text(spot.lit), ...SPOTS[spot.clause]![index]! };
  }),
  REDUCED.roads.map(([u, v]) => ({ from: u.id, to: v.id })),
);

/** Every clique of size k, found by brute force (fine for 7 nodes). Used to pick the one the lesson shows. */
export function cliques(): string[][] {
  const joined = new Set(REDUCED.roads.map(([u, v]) => `${u.id}|${v.id}`));
  const isRoad = (a: Spot, b: Spot) => joined.has(`${a.id}|${b.id}`) || joined.has(`${b.id}|${a.id}`);
  const out: string[][] = [];
  const pick = (clause: number, chosen: Spot[]) => {
    if (clause === REDUCED.k) return out.push(chosen.map((s) => s.id));
    for (const spot of REDUCED.nodes.filter((s) => s.clause === clause)) {
      if (chosen.every((c) => isRoad(c, spot))) pick(clause + 1, [...chosen, spot]);
    }
  };
  pick(0, []);
  return out;
}

/** True when setting the variables this way makes every clause true. */
export function satisfies(values: Record<string, boolean>): boolean {
  return CLAUSES.every((clause) => clause.some((l) => values[l.name] !== l.negated));
}

/** The clique the lesson highlights: b from clause 1, ¬a from clause 2, b from clause 3. */
export const SHOWN = ["b1", "na2", "b3"];

/**
 * Marks: "accent" = the clause being turned into nodes, "dim" = parts of the graph not built yet,
 * "focus" = what a step looks at, "change" = a road left out, "settled" = the clique and its roads.
 */
export function recordReduction(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  const all = GRAPH.nodes.map((n) => n.id);
  const allRoads = GRAPH.edges.map((e) => edgeKey(e.from, e.to));
  const dimRoads = Object.fromEntries(allRoads.map((k) => [k, "dim" as VizMark]));
  const inClause = (i: number) => REDUCED.nodes.filter((s) => s.clause === i).map((s) => s.id);

  frame.marks = Object.fromEntries(all.map((id) => [id, "dim" as VizMark]));
  frame.edgeMarks = dimRoads;
  rec.step(frame, `The formula ${FORMULA}: can a, b and c be set so it comes out true? Translate it into a graph question instead.`, LINES.nodes);

  for (let i = 0; i < CLAUSES.length; i++) {
    frame.marks = { ...frame.marks, ...Object.fromEntries(inClause(i).map((id) => [id, "accent" as VizMark])) };
    rec.step(frame, `Clause ${i + 1}, (${CLAUSES[i]!.map(text).join(" ∨ ")}), becomes ${CLAUSES[i]!.length} nodes: one per way to make it true.`, LINES.nodes);
  }

  frame.marks = Object.fromEntries(all.map((id) => [id, "accent" as VizMark]));
  frame.edgeMarks = Object.fromEntries(allRoads.map((k) => [k, "focus" as VizMark]));
  rec.step(frame, `Join two nodes when they come from different clauses and do not contradict each other. That gives ${allRoads.length} roads.`, [LINES.different, LINES.compatible, LINES.push]);

  frame.marks = { ...Object.fromEntries(all.map((id) => [id, "dim" as VizMark])), a1: "change", na2: "change" };
  frame.edgeMarks = dimRoads;
  rec.step(frame, "a in clause 1 and ¬a in clause 2 get no road: no setting makes both true. Contradictions are exactly the missing roads.", LINES.compatible);

  frame.marks = { ...Object.fromEntries(all.map((id) => [id, "dim" as VizMark])), ...Object.fromEntries(SHOWN.map((id) => [id, "settled" as VizMark])) };
  frame.edgeMarks = {
    ...dimRoads,
    ...Object.fromEntries(
      GRAPH.edges.filter((e) => SHOWN.includes(e.from) && SHOWN.includes(e.to)).map((e) => [edgeKey(e.from, e.to), "settled" as VizMark]),
    ),
  };
  frame.visited = SHOWN;
  rec.step(frame, "Ask: is there a clique of size 3, one node per clause, all joined? Here is one: b, ¬a, b.", LINES.k);

  rec.step(frame, "Read it back: b true, a false (c can be anything). Every clause gets a true literal, so the formula is true. Any 3-clique gives a satisfying setting, and any satisfying setting gives a 3-clique.", LINES.k);
  return rec.done();
}

const { graphIso, factor, sat, threeCol, clique, hamCycle, tsp, sudoku } = PROBLEMS;
export const MAP = defineClassMap([factor, graphIso, sat, threeCol, clique, hamCycle, tsp, sudoku]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["pspace", "np", "p", "conp", "graphIso", "factor", "sat"], [
    {
      marks: { np: "accent", sat: "change" },
      arrows: [
        { from: "graphIso", to: "sat", mark: "focus" },
        { from: "factor", to: "sat", mark: "focus" },
      ],
      caption: "Cook–Levin theorem (1971): every problem in NP reduces to SAT. A checker program, run on a guessed certificate, can be written out as one big formula.",
    },
    {
      show: ["npc", "clique"],
      marks: { npc: "accent", sat: "settled", clique: "change" },
      arrows: [{ from: "sat", to: "clique", mark: "change" }],
      caption: "SAT reduces to Clique (just watched). Clique is in NP, so it is NP-complete too: as hard as SAT, and through SAT, as hard as everything in NP.",
    },
    {
      show: ["threeCol", "hamCycle", "tsp", "sudoku"],
      marks: { npc: "accent", sat: "settled", clique: "settled", threeCol: "settled", hamCycle: "settled", tsp: "settled", sudoku: "settled" },
      arrows: [
        { from: "sat", to: "clique", mark: "settled" },
        { from: "sat", to: "threeCol", mark: "settled" },
        { from: "threeCol", to: "sudoku", mark: "settled" },
        { from: "sat", to: "hamCycle", mark: "settled" },
        { from: "hamCycle", to: "tsp", mark: "settled" },
      ],
      caption: "Each new reduction adds to the family. Thousands of problems are now known to be NP-complete, all reducible to each other in polynomial time.",
    },
    {
      marks: { npc: "accent", p: "focus" },
      caption: "So they stand or fall together: a polynomial algorithm for any one of them would put all of NP in P. Decades of trying have not produced one.",
    },
  ]);
}
