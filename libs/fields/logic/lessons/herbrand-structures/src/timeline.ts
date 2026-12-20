import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import { PEOPLE, type Pair } from "./lesson-data";
import { LEAST_MODEL_SOURCE } from "./source";

const line = (needle: string) => lineOf(LEAST_MODEL_SOURCE, needle);
export const LEAST_LINES = {
  start: line("function ancestors"),
  rule1: line("// rule 1"),
  rule2: line("// rule 2"),
  fixpoint: line("if (next.size === anc.size)"),
} as const;

const key = (x: string, y: string) => `${x}→${y}`;

/** The rounds of the evaluation: what Anc holds after each one, until a round adds nothing. */
export function rounds(parent: readonly Pair[]): Set<string>[] {
  const result: Set<string>[] = [];
  let anc = new Set<string>();
  while (true) {
    const next = new Set(anc);
    for (const [x, y] of parent) next.add(key(x, y));
    for (const fact of anc) {
      const [x, y] = fact.split("→");
      for (const [p, z] of parent) if (p === y) next.add(key(x!, z));
    }
    if (next.size === anc.size) return result;
    result.push(next);
    anc = next;
  }
}

/** Every pair of names, the Herbrand base of a two-place relation. */
export const PAIRS = PEOPLE.flatMap((x) => PEOPLE.map((y) => [x, y] as const));

export function ancestorTable(roundCount: number): TruthTableShape {
  return defineTruthTable(
    [
      { id: "x", label: "x", input: true },
      { id: "y", label: "y", input: true },
      { id: "parent", label: "Parent(x, y)", input: true },
      ...Array.from({ length: roundCount }, (_, i) => ({ id: `r${i + 1}`, label: `Anc, round ${i + 1}` })),
    ],
    PAIRS.length,
  );
}

/**
 * The least Herbrand model of the ancestor rules, round by round. The rows are every pair of names: in a
 * Herbrand structure, those are all the atoms there are.
 *
 * Marks: change = a fact first derived in this round; settled = a fact known from an earlier round;
 * focus = the round's column; dim = rows that stay false.
 */
export function recordLeastModel(parent: readonly Pair[]): Timeline<TruthTableFrame> {
  const all = rounds(parent);
  const shape = ancestorTable(all.length);
  const parentSet = new Set(parent.map(([x, y]) => key(x, y)));
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = PAIRS.map(([x, y]) => [x, y, parentSet.has(key(x, y)), ...all.map(() => null)]);
  const cellMarks: Record<string, VizMark> = {};
  PAIRS.forEach(([x, y], r) => {
    if (parentSet.has(key(x, y))) cellMarks[truthCellKey(r, "parent")] = "accent";
  });
  const snap = () => values.map((row) => [...row]);

  rec.step(
    truthTableFrame(shape, { values: snap(), cellMarks: { ...cellMarks } }),
    `A Herbrand structure: the domain is the names ${PEOPLE.join(", ")}, and nothing else. Every row is one atom Anc(x, y) the language can state. The facts are the ${parent.length} Parent rows; Anc is still unknown.`,
    LEAST_LINES.start,
  );
  let known = new Set<string>();
  all.forEach((round, i) => {
    const id = `r${i + 1}`;
    const added = [...round].filter((fact) => !known.has(fact));
    PAIRS.forEach(([x, y], r) => {
      const fact = key(x, y);
      values[r]![3 + i] = round.has(fact);
      if (round.has(fact)) cellMarks[truthCellKey(r, id)] = known.has(fact) ? "settled" : "change";
    });
    const pretty = added.map((fact) => `Anc(${fact.replace("→", ", ")})`).join(", ");
    rec.step(
      truthTableFrame(shape, { values: snap(), cellMarks: { ...cellMarks }, columnMarks: { [id]: "focus" } }),
      i === 0
        ? `Round 1: rule 1 copies every Parent fact into Anc: ${pretty}. Every other atom stays F.`
        : `Round ${i + 1}: rule 2 joins what round ${i} knew with Parent, and adds ${pretty}.`,
      i === 0 ? LEAST_LINES.rule1 : LEAST_LINES.rule2,
    );
    known = round;
  });
  const last = `r${all.length}`;
  const dims: Record<number, VizMark> = {};
  PAIRS.forEach(([x, y], r) => {
    if (!known.has(key(x, y))) dims[r] = "dim";
  });
  rec.step(
    truthTableFrame(shape, { values: snap(), cellMarks: { ...cellMarks }, rowMarks: dims, columnMarks: { [last]: "accent" }, verdict: { holds: true, text: `Least Herbrand model: ${known.size} Anc facts` } }),
    `Round ${all.length + 1} adds nothing, so this is a fixpoint. It is the least Herbrand model: it makes both rules true, and every other model of the rules contains these ${known.size} facts. The ${PAIRS.length - known.size} atoms never derived are false, which is exactly what a database answers for a row that is not there.`,
    LEAST_LINES.fixpoint,
  );
  return rec.done();
}
