import { adjacentTo, createRecorder, defineGraph, edgeBetween, edgeKey, graphFrame, type GraphFrame, type GraphShape, type Timeline, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import type { Structure } from "./lesson-data";
import { MODEL_SOURCE } from "./source";

const line = (needle: string) => lineOf(MODEL_SOURCE, needle);
export const MODEL_LINES = {
  start: line("function checkModel"),
  witness: line("const y = g.neighbours(x)[0];"),
  alone: line("if (y === undefined)"),
  edge: line("const z = g.neighbours(x).find"),
  triangle: line("if (z !== undefined)"),
  model: line('return "a model of T";'),
} as const;

/** The structure as the code sees it. */
export interface Graph {
  vertices: string[];
  edges: [string, string][];
  neighbours: (x: string) => string[];
  adjacent: (a: string, b: string) => boolean;
}

export function asGraph(structure: Structure): Graph {
  const shape = graphShape(structure);
  return {
    vertices: structure.vertices,
    edges: structure.edges,
    neighbours: (x) => adjacentTo(shape, x),
    adjacent: (a, b) => edgeBetween(shape, a, b) !== undefined,
  };
}

/** The vertices on a circle, unless the structure places them. */
export function graphShape(structure: Structure): GraphShape {
  const n = structure.vertices.length;
  return defineGraph(
    structure.vertices.map((id, i) => {
      const [x, y] = structure.at?.[id] ?? [50 + 38 * Math.sin((2 * Math.PI * i) / n), 50 - 36 * Math.cos((2 * Math.PI * i) / n)];
      return { id, label: id, x: Math.round(x), y: Math.round(y) };
    }),
    structure.edges.map(([from, to]) => ({ from, to })),
  );
}

export type Verdict = { model: true } | { model: false; axiom: 1; alone: string } | { model: false; axiom: 2; triangle: [string, string, string] };

/** The lesson's own check: the same loops as the code, with the reason kept as data. */
export function verdictOf(structure: Structure): Verdict {
  const g = asGraph(structure);
  for (const x of g.vertices) if (g.neighbours(x).length === 0) return { model: false, axiom: 1, alone: x };
  for (const [x, y] of g.edges) {
    const z = g.neighbours(x).find((z) => g.adjacent(y, z));
    if (z !== undefined) return { model: false, axiom: 2, triangle: [x, y, z] };
  }
  return { model: true };
}

const keyOf = (shape: GraphShape, a: string, b: string) => {
  const edge = edgeBetween(shape, a, b)!;
  return edgeKey(edge.from, edge.to);
};

/**
 * Checking whether a structure is a model of T: axiom (1) vertex by vertex, with a witness edge for each, then
 * axiom (2) edge by edge, looking for a third vertex joined to both ends.
 *
 * Marks: focus = the vertex or edge being checked; settled = a vertex with its witness edge; change = the
 * counterexample (a lone vertex or a triangle).
 */
export function recordCheck(structure: Structure): Timeline<GraphFrame> {
  const shape = graphShape(structure);
  const g = asGraph(structure);
  const rec = createRecorder<GraphFrame>();
  const marks: Record<string, VizMark> = {};
  const edgeMarks: Record<string, VizMark> = {};
  const badges: Record<string, string> = {};
  const visited: string[] = [];
  const frame = (extra: Partial<GraphFrame> = {}) =>
    graphFrame({ marks: { ...marks, ...extra.marks }, edgeMarks: { ...edgeMarks, ...extra.edgeMarks }, badges: { ...badges }, visited: [...visited] });

  rec.step(
    frame(),
    `Is ${structure.name}, ${structure.describe}, a model of T? Its domain is the ${structure.vertices.length} vertices, and E(x, y) is true when an edge joins x and y. It is a model if both axioms are true in it.`,
    MODEL_LINES.start,
  );
  for (const x of g.vertices) {
    const y = g.neighbours(x)[0];
    if (y === undefined) {
      marks[x] = "change";
      rec.step(frame({ marks: { [x]: "change" } }), `x = ${x}: no edge leaves ${x}, so ∃y E(${x}, y) has no witness. Axiom (1) is false: ${structure.name} is not a model.`, MODEL_LINES.alone);
      return rec.done();
    }
    marks[x] = "settled";
    badges[x] = `y=${y}`;
    visited.push(x);
    rec.step(frame({ marks: { [x]: "focus", [y]: "accent" }, edgeMarks: { [keyOf(shape, x, y)]: "settled" } }), `x = ${x}: E(${x}, ${y}) holds, so y = ${y} is a witness for ∃y E(${x}, y).`, MODEL_LINES.witness);
  }
  rec.step(frame(), `Every vertex has a witness: axiom (1), ∀x ∃y E(x, y), is true in ${structure.name}. Now axiom (2): no three vertices are all joined. Check each edge for a vertex joined to both of its ends.`, MODEL_LINES.edge);
  for (const [x, y] of g.edges) {
    const z = g.neighbours(x).find((z) => g.adjacent(y, z));
    const key = keyOf(shape, x, y);
    if (z !== undefined) {
      rec.step(
        frame({ marks: { [x]: "change", [y]: "change", [z]: "change" }, edgeMarks: { [key]: "change", [keyOf(shape, y, z)]: "change", [keyOf(shape, x, z)]: "change" } }),
        `Edge ${x}–${y}: ${z} is joined to both, so E(${x}, ${y}), E(${y}, ${z}) and E(${x}, ${z}) are all true. That triangle is a witness for the ∃ inside axiom (2), so the axiom is false: ${structure.name} is not a model of T.`,
        MODEL_LINES.triangle,
      );
      return rec.done();
    }
    rec.step(frame({ marks: { [x]: "focus", [y]: "focus" }, edgeMarks: { [key]: "focus" } }), `Edge ${x}–${y}: no vertex is joined to both ${x} and ${y}.`, MODEL_LINES.edge);
  }
  rec.step(frame(), `No triangle anywhere: axiom (2) is true too, so ${structure.name} is a model of T.`, MODEL_LINES.model);
  return rec.done();
}

/** One row per candidate structure: is each axiom true in it, and is it a model. */
export const CANDIDATE_TABLE = (count: number): TruthTableShape =>
  defineTruthTable(
    [
      { id: "name", label: "Structure", input: true },
      { id: "a1", label: "(1) no one alone" },
      { id: "a2", label: "(2) no triangle" },
      { id: "model", label: "Model of T" },
    ],
    count,
    "What it is",
  );

export function candidateFrame(candidates: readonly Structure[]): TruthTableFrame {
  const values: TruthCell[][] = [];
  const cellMarks: Record<string, VizMark> = {};
  candidates.forEach((structure, r) => {
    const verdict = verdictOf(structure);
    const g = asGraph(structure);
    const a1 = g.vertices.every((x) => g.neighbours(x).length > 0);
    const a2 = !g.edges.some(([x, y]) => g.neighbours(x).some((z) => g.adjacent(y, z)));
    values.push([structure.name, a1, a2, verdict.model]);
    cellMarks[truthCellKey(r, "model")] = verdict.model ? "settled" : "dim";
    if (!a1) cellMarks[truthCellKey(r, "a1")] = "change";
    if (!a2) cellMarks[truthCellKey(r, "a2")] = "change";
  });
  const models = candidates.filter((s) => verdictOf(s).model).map((s) => s.name);
  return truthTableFrame(CANDIDATE_TABLE(candidates.length), {
    values,
    cellMarks,
    notes: Object.fromEntries(candidates.map((s, r) => [r, s.describe])),
    verdict: { holds: true, text: `Models of T: ${models.join(" and ")}` },
  });
}
