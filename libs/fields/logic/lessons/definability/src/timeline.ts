import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import { DEFINITIONS, definedSet } from "./formulas";
import { EDGES, MIRROR, VERTICES, type Vertex } from "./lesson-data";
import { SYMMETRY_SOURCE } from "./source";

const line = (needle: string) => lineOf(SYMMETRY_SOURCE, needle);
export const SYMMETRY_LINES = {
  automorphism: line("return g.edges.every"),
  preserved: line("function preservedBy"),
  moved: line("if (!set.has(sigma[x])) return false;"),
  kept: line("return true;"),
} as const;

export const isAutomorphism = (sigma: Record<Vertex, Vertex>) =>
  new Set(Object.values(sigma)).size === VERTICES.length &&
  EDGES.every(([u, v]) => EDGES.some(([a, b]) => (a === sigma[u] && b === sigma[v]) || (a === sigma[v] && b === sigma[u])));

export const preserved = (set: readonly Vertex[], sigma: Record<Vertex, Vertex>) => set.every((x) => set.includes(sigma[x]));

const setText = (set: readonly string[]) => `{${set.join(", ")}}`;

export const DEFINABILITY_TABLE: TruthTableShape = defineTruthTable(
  [
    { id: "x", label: "x", input: true },
    ...DEFINITIONS.map((d) => ({ id: d.id, label: d.label })),
    { id: "sigma", label: "σ(x)" },
    { id: "target", label: "x = a" },
  ],
  VERTICES.length,
);

/**
 * Three formulas evaluated at every vertex, the path's mirror symmetry, and the check that it never splits a
 * definable set but does split {a}.
 *
 * Marks: focus = the column being filled; settled = a vertex in a defined set; change = the cells that show σ
 * splitting the set; accent = the pairs σ swaps.
 */
export function recordDefinability(target: readonly Vertex[]): Timeline<TruthTableFrame> {
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = VERTICES.map((x) => [x, ...DEFINITIONS.map(() => null), null, null]);
  const cellMarks: Record<string, VizMark> = {};
  const snap = () => values.map((row) => [...row]);
  const col = (id: string) => DEFINABILITY_TABLE.columns.findIndex((c) => c.id === id);

  rec.step(
    truthTableFrame(DEFINABILITY_TABLE, { values: snap() }),
    `The structure is the path a – b – c – d – e, with one relation, E. A formula φ(x) with one free variable defines the set of vertices where it is true. Which sets of vertices can a formula define?`,
  );
  for (const d of DEFINITIONS) {
    const set = definedSet(d.formula);
    VERTICES.forEach((x, r) => {
      values[r]![col(d.id)] = set.includes(x);
      if (set.includes(x)) cellMarks[truthCellKey(r, d.id)] = "settled";
    });
    rec.step(
      truthTableFrame(DEFINABILITY_TABLE, { values: snap(), cellMarks: { ...cellMarks }, columnMarks: { [d.id]: "focus" } }),
      `${d.label} = ${d.text}. It is true at ${set.join(" and ")}, so it defines ${setText(set)}.`,
    );
  }
  if (!isAutomorphism(MIRROR)) throw new Error("The mirror must be an automorphism.");
  VERTICES.forEach((x, r) => (values[r]![col("sigma")] = MIRROR[x]));
  const swapped: Record<number, VizMark> = {};
  VERTICES.forEach((x, r) => {
    if (MIRROR[x] !== x) swapped[r] = "accent";
  });
  rec.step(
    truthTableFrame(DEFINABILITY_TABLE, { values: snap(), cellMarks: { ...cellMarks }, columnMarks: { sigma: "focus" }, rowMarks: swapped }),
    `σ flips the path end to end: a ↔ e, b ↔ d, and c stays. Every edge goes to an edge (a–b becomes e–d, and so on), so σ is an automorphism, a symmetry of the structure. The structure cannot tell a from e.`,
    SYMMETRY_LINES.automorphism,
  );
  const definedSets = DEFINITIONS.map((d) => definedSet(d.formula));
  rec.step(
    truthTableFrame(DEFINABILITY_TABLE, { values: snap(), cellMarks: { ...cellMarks }, columnMarks: Object.fromEntries(DEFINITIONS.map((d) => [d.id, "accent" as VizMark])) }),
    `Compare rows that σ swaps: a and e agree in every column, and so do b and d. ${definedSets.map(setText).join(", ")}: σ maps each defined set onto itself. That is no accident: σ preserves E, so it preserves every formula built from E, and a formula true of x is true of σ(x).`,
    SYMMETRY_LINES.kept,
  );
  VERTICES.forEach((x, r) => (values[r]![col("target")] = target.includes(x)));
  const split = VERTICES.flatMap((x, r) => (target.includes(x) && !target.includes(MIRROR[x]) ? [r, VERTICES.indexOf(MIRROR[x])] : []));
  const marks = { ...cellMarks, ...Object.fromEntries(split.map((r) => [truthCellKey(r, "target"), "change" as VizMark])), ...Object.fromEntries(split.map((r) => [truthCellKey(r, "sigma"), "change" as VizMark])) };
  const definable = preserved(target, MIRROR);
  rec.step(
    truthTableFrame(DEFINABILITY_TABLE, {
      values: snap(),
      cellMarks: marks,
      columnMarks: { target: "focus" },
      verdict: definable ? { holds: true, text: `${setText(target)} is not split by σ` } : { holds: false, text: `${setText(target)} is not definable` },
    }),
    definable
      ? `σ does not split ${setText(target)}, so symmetry does not rule it out.`
      : `Now ${setText(target)}: a is in it, and σ(a) = e is not. Any formula true of a would be true of e as well, so no formula is true of a alone. ${setText(target)} cannot be defined, by any formula, however long. Add a constant naming a, and it can.`,
    definable ? SYMMETRY_LINES.kept : SYMMETRY_LINES.moved,
  );
  return rec.done();
}
