import { branch, createRecorder, defineTree, treeFrame, type Timeline, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import {
  assignments,
  defineTruthTable,
  evaluate,
  lineOf,
  showProof,
  showAssignment,
  truthCellKey,
  truthTableFrame,
  variablesOf,
  type Assignment,
  type Formula,
  type ProofLine,
  type TruthCell,
  type TruthTableFrame,
  type TruthTableShape,
} from "@cs/logic-shared";
import { KALMAR_SOURCE, SOUND_SOURCE } from "./source";

const soundLine = (needle: string) => lineOf(SOUND_SOURCE, needle);
export const SOUND_LINES = {
  start: soundLine("function isSound"),
  skip: soundLine("continue; // row out of play"),
  line: soundLine("if (!evaluate(line, env))"),
  done: soundLine("return true;"),
} as const;

const kalmarLine = (needle: string) => lineOf(KALMAR_SOURCE, needle);
export const KALMAR_LINES = {
  start: kalmarLine("function provable"),
  lemma: kalmarLine("return evaluate(phi, rowOf(fixed));"),
  cases: kalmarLine("return withX && withNotX;"),
} as const;

/* ───────────────────────────── Soundness ───────────────────────────── */

const variablesOfProof = (lines: readonly ProofLine[]) => [...new Set(lines.flatMap((l) => variablesOf(l.formula)))].sort();

/** The variables, then one column per line of the proof, titled "(k) formula". */
export function soundTable(lines: readonly ProofLine[]): TruthTableShape {
  const names = variablesOfProof(lines);
  return defineTruthTable(
    [...names.map((name) => ({ id: name, label: name, input: true })), ...lines.map((l, i) => ({ id: `l${i + 1}`, label: `(${i + 1}) ${showProof(l.formula)}` }))],
    2 ** names.length,
    "Row",
  );
}

/**
 * The brute-force soundness check, row by row: a row where some hypothesis is false is out of play; in every
 * other row, every line of the proof must be true.
 *
 * Marks: focus = the row being checked; dim = a row out of play; settled = a row where every line holds;
 * change = a line that is false although the hypotheses are true (never happens for a real proof).
 */
export function recordSoundness(lines: readonly ProofLine[], hypotheses: readonly Formula[]): Timeline<TruthTableFrame> {
  const shape = soundTable(lines);
  const names = variablesOfProof(lines);
  const rows = assignments(names);
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = rows.map(() => shape.columns.map(() => null));
  const rowMarks: Record<number, VizMark> = {};
  const notes: Record<number, string> = {};
  const hyps = hypotheses.map((h) => showProof(h)).join(", ");
  const goal = showProof(lines.at(-1)!.formula);
  const snap = () => values.map((row) => [...row]);

  rec.step(
    truthTableFrame(shape, { values: snap() }),
    `A proof of ${goal} from ${hyps}, one column per line. Soundness says that a proof can never lead from true hypotheses to a false line. Check it the slow way: every row of the truth table.`,
    SOUND_LINES.start,
  );
  let failed = false;
  for (const [index, env] of rows.entries()) {
    values[index] = [...names.map((name) => env[name]!), ...lines.map((l) => evaluate(l.formula, env))];
    const falseHyp = hypotheses.find((h) => !evaluate(h, env));
    if (falseHyp) {
      rowMarks[index] = "dim";
      notes[index] = "out of play";
      rec.step(
        truthTableFrame(shape, { values: snap(), rowMarks: { ...rowMarks, [index]: "focus" }, notes: { ...notes } }),
        `${showAssignment(env)}: the hypothesis ${showProof(falseHyp)} is false here, so this row is out of play. A proof promises nothing when its assumptions fail, and some lines may be false.`,
        SOUND_LINES.skip,
      );
      continue;
    }
    const bad = lines.findIndex((l) => !evaluate(l.formula, env));
    const cellMarks = bad >= 0 ? { [truthCellKey(index, `l${bad + 1}`)]: "change" as VizMark } : {};
    rowMarks[index] = bad >= 0 ? "focus" : "settled";
    notes[index] = bad >= 0 ? `line ${bad + 1} is false` : "every line true";
    rec.step(
      truthTableFrame(shape, { values: snap(), rowMarks: { ...rowMarks, [index]: "focus" }, cellMarks, notes: { ...notes } }),
      bad >= 0
        ? `${showAssignment(env)}: every hypothesis is true but line ${bad + 1} is false. This is not a sound step.`
        : `${showAssignment(env)}: every hypothesis is true, and so is every line. A hypothesis is true because the row says so, and each modus ponens line is true because both of its premises are: from T and T → ψ, ψ must be T.`,
      SOUND_LINES.line,
    );
    if (bad >= 0) failed = true;
  }
  rec.step(
    truthTableFrame(shape, {
      values: snap(),
      rowMarks,
      notes: { ...notes },
      verdict: failed ? { holds: false, text: "Not sound: a line fails" } : { holds: true, text: `Sound: ${hyps} ⊨ ${goal}` },
    }),
    failed
      ? "Some row makes the hypotheses true and a line false."
      : `In every row where ${hyps} are all true, ${goal} is true: the hypotheses entail it, written ⊨. The same argument works for every proof, because every axiom is a tautology and modus ponens never turns true into false. So ⊢ implies ⊨.`,
    SOUND_LINES.done,
  );
  return rec.done();
}

/* ──────────────────────────── Completeness ─────────────────────────── */

const literalText = (name: string, value: boolean) => (value ? name : `¬${name}`);
const nodeId = (fixed: readonly [string, boolean][]) => (fixed.length === 0 ? "root" : fixed.map(([name, value]) => (value ? name : `n${name}`)).join("-"));
const nodeLabel = (fixed: readonly [string, boolean][]) => (fixed.length === 0 ? "⊢ φ" : fixed.map(([name, value]) => literalText(name, value)).join(","));

/** The tree of Kalmár's recursion: the root fixes nothing, each level fixes one more variable, T on the left. */
export function kalmarTree(formula: Formula): TreeShape {
  const names = variablesOf(formula);
  const build = (fixed: [string, boolean][]): TreeSpec => {
    const next = names[fixed.length];
    if (next === undefined) return branch(nodeId(fixed), nodeLabel(fixed));
    return branch(nodeId(fixed), nodeLabel(fixed), build([...fixed, [next, true]]), build([...fixed, [next, false]]));
  };
  return defineTree("tree", build([]));
}

/**
 * Kalmár's proof that every tautology is provable, as the recursion runs it: at a leaf, every variable is fixed
 * to a literal, and Kalmár's lemma proves φ (when φ is true in that row) or ¬φ; going up, proof by cases removes
 * one variable at a time, until no hypothesis is left.
 *
 * Marks: focus = the call being made; accent = calls waiting for their children; settled = proved φ;
 * change = proved ¬φ instead (the formula is not a tautology).
 */
export function recordKalmar(formula: Formula): Timeline<TreeFrame> {
  const names = variablesOf(formula);
  const rec = createRecorder<TreeFrame>();
  const marks: Record<string, VizMark> = {};
  const badges: Record<string, string> = {};
  const visited: string[] = [];
  const frame = (current?: string, mark: VizMark = "focus") => treeFrame({ marks: current ? { ...marks, [current]: mark } : { ...marks }, badges: { ...badges }, visited: [...visited] });

  rec.step(
    frame(),
    `Completeness: if φ is a tautology, then ⊢ φ. Take φ = ${showProof(formula)}, with ${names.length} variables. The proof is a recursion: fix the variables one at a time, prove φ at the bottom from the fixed literals, then remove them on the way back up.`,
    KALMAR_LINES.start,
  );

  const visit = (fixed: [string, boolean][]): boolean => {
    const id = nodeId(fixed);
    const next = names[fixed.length];
    const literals = fixed.map(([name, value]) => literalText(name, value)).join(", ");
    if (next === undefined) {
      const env: Assignment = Object.fromEntries(fixed);
      const value = evaluate(formula, env);
      marks[id] = value ? "settled" : "change";
      badges[id] = value ? "⊢ φ" : "⊢ ¬φ";
      visited.push(id);
      rec.step(
        frame(id, value ? "settled" : "change"),
        value
          ? `${literals}: φ is true in this row of its truth table, so Kalmár's lemma gives ${literals} ⊢ φ. The lemma builds the proof from the bottom of φ up, proving each part or its negation from the literals.`
          : `${literals}: φ is false in this row, so the lemma only gives ${literals} ⊢ ¬φ. φ is not a tautology, and the recursion cannot remove these literals.`,
        KALMAR_LINES.lemma,
      );
      return value;
    }
    marks[id] = "accent";
    const left = visit([...fixed, [next, true]]);
    const right = visit([...fixed, [next, false]]);
    const both = left && right;
    marks[id] = both ? "settled" : "change";
    badges[id] = both ? "⊢ φ" : "✗";
    visited.push(id);
    const from = fixed.length === 0 ? "" : `${literals} `;
    rec.step(
      frame(id, both ? "settled" : "change"),
      both
        ? `Both children prove φ: one with ${next}, one with ¬${next}. Proof by cases (if Γ, ${next} ⊢ φ and Γ, ¬${next} ⊢ φ, then Γ ⊢ φ) removes ${next}: ${from}⊢ φ.${fixed.length === 0 ? " No hypothesis is left: φ is a theorem." : ""}`
        : `A child failed to prove φ, so ${next} cannot be removed here.`,
      KALMAR_LINES.cases,
    );
    return both;
  };
  visit([]);
  return rec.done();
}
