import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  assignments,
  columnLabel,
  defineTruthTable,
  evaluate,
  fullTruthTable,
  show,
  showAssignment,
  subformulas,
  tabulatedParts,
  tf,
  truthCellKey,
  truthTableFrame,
  TRUTH_MAX_COLUMNS,
  variablesOf,
  type Assignment,
  type Formula,
  type TruthCell,
  type TruthColumn,
  type TruthTableFrame,
  type TruthTableShape,
} from "@cs/logic-shared";

export interface Comparison {
  shape: TruthTableShape;
  /** Every row's cells, filled. */
  values: TruthCell[][];
  rows: Assignment[];
  /** The ids of the two whole formulas' columns. */
  leftId: string;
  rightId: string;
}

/**
 * One table for two formulas: the variables of both, the parts of the left one, then the parts of the right one,
 * each formula's own column last in its group. A part both share gets one column. When that is too wide, only
 * the two whole formulas get columns.
 */
export function comparison(left: Formula, right: Formula): Comparison {
  const names = [...new Set([...variablesOf(left), ...variablesOf(right)])].sort();
  if (names.length > TRUTH_MAX_COLUMNS - 2) throw new Error(`A comparison has room for ${TRUTH_MAX_COLUMNS - 2} variables at most.`);
  const all = (f: Formula) => (f.kind === "var" || f.kind === "const" ? [f] : subformulas(f));
  /** Parts without repeats, and without the variables, which already have their input columns. */
  const unique = (parts: Formula[]) => {
    const seen = new Set<string>(names);
    return parts.filter((part) => {
      const text = show(part);
      if (seen.has(text)) return false;
      seen.add(text);
      return true;
    });
  };
  let parts = unique([...all(left), ...all(right)]);
  if (names.length + parts.length > TRUTH_MAX_COLUMNS) parts = unique([left, right]);
  const columns: TruthColumn[] = [...names.map((name) => ({ id: name, label: name, input: true })), ...parts.map((part, index) => ({ id: `f${index}`, label: columnLabel(part) }))];
  const idOf = (f: Formula) => (f.kind === "var" ? f.name : columns[names.length + parts.findIndex((part) => show(part) === show(f))]!.id);
  const rows = assignments(names);
  const values = rows.map((env) => [...names.map((name) => env[name]!), ...parts.map((part) => evaluate(part, env))]);
  return { shape: defineTruthTable(columns, rows.length), values, rows, leftId: idOf(left), rightId: idOf(right) };
}

/** The row where two formulas disagree first, or -1. */
export function firstDifference(left: Formula, right: Formula): number {
  return comparison(left, right).rows.findIndex((env) => evaluate(left, env) !== evaluate(right, env));
}

/**
 * Checks `left` ≡ `right` the way a truth table does: fill a row, compare the two marked columns, go on.
 * It stops at the first row where they differ, because one counterexample is enough.
 *
 * Marks: accent = the two columns being compared; focus = the row being checked; settled = two cells that
 * agree; change = two cells that disagree.
 */
export function recordEquivalence(left: Formula, right: Formula): Timeline<TruthTableFrame> {
  const { shape, values, rows, leftId, rightId } = comparison(left, right);
  const names = rows[0] ? Object.keys(rows[0]) : [];
  const rec = createRecorder<TruthTableFrame>();
  const filled: TruthCell[][] = values.map((row) => row.map((cell, c) => (c < names.length ? cell : null)));
  const columnMarks: Record<string, VizMark> = { [leftId]: "accent", [rightId]: "accent" };
  const agreed: Record<string, VizMark> = {};

  rec.step(
    truthTableFrame(shape, { values: filled.map((row) => [...row]), columnMarks }),
    `Is ${show(left)} equivalent to ${show(right)}? Two formulas are equivalent when they have the same value in every row. The table lists the ${rows.length} rows, and the two marked columns are the ones to compare.`,
  );

  for (const [r, env] of rows.entries()) {
    filled[r] = [...values[r]!];
    const a = evaluate(left, env);
    const b = evaluate(right, env);
    const cells = { [truthCellKey(r, leftId)]: (a === b ? "settled" : "change") as VizMark, [truthCellKey(r, rightId)]: (a === b ? "settled" : "change") as VizMark };
    if (a !== b) {
      rec.step(
        truthTableFrame(shape, { values: filled.map((row) => [...row]), columnMarks, rowMarks: { [r]: "focus" }, cellMarks: { ...agreed, ...cells }, verdict: { holds: false, text: `Not equivalent: they differ in row ${r + 1}` } }),
        `Row ${r + 1}, ${showAssignment(env)}: ${show(left)} is ${tf(a)} but ${show(right)} is ${tf(b)}. One row where they differ is enough: they are not equivalent, and this row is the counterexample.`,
      );
      return rec.done();
    }
    Object.assign(agreed, cells);
    rec.step(
      truthTableFrame(shape, { values: filled.map((row) => [...row]), columnMarks, rowMarks: { [r]: "focus" }, cellMarks: { ...agreed } }),
      `Row ${r + 1}, ${showAssignment(env)}: both are ${tf(a)}.${r === 0 ? " They agree, so go on to the next row." : ""}`,
    );
  }

  rec.step(
    truthTableFrame(shape, { values, columnMarks, cellMarks: agreed, verdict: { holds: true, text: "Equivalent: they agree in every row" } }),
    `The two columns agree in all ${rows.length} rows, so ${show(left)} ≡ ${show(right)}: anywhere one appears, the other can replace it without changing anything.`,
  );
  return rec.done();
}

/** The term a row adds to the DNF: the ∧ of its literals, such as ¬p ∧ q ∧ r. */
export const minterm = (env: Assignment) => Object.entries(env).map(([name, value]) => (value ? name : `¬${name}`)).join(" ∧ ");
/** The clause a row adds to the CNF: the ∨ of the opposite literals, false in that row only. */
export const maxterm = (env: Assignment) => Object.entries(env).map(([name, value]) => (value ? `¬${name}` : name)).join(" ∨ ");

/** The DNF and CNF read off a formula's table, as text. */
export function readOff(formula: Formula): { dnf: string; cnf: string } {
  const rows = assignments(variablesOf(formula));
  const join = (terms: string[], by: string, empty: string) =>
    terms.length === 0 ? empty : terms.map((term) => (terms.length > 1 && term.includes(" ") ? `(${term})` : term)).join(by);
  return {
    dnf: join(rows.filter((env) => evaluate(formula, env)).map(minterm), " ∨ ", "⊥"),
    cnf: join(rows.filter((env) => !evaluate(formula, env)).map(maxterm), " ∧ ", "⊤"),
  };
}

/** The formula's truth table with a column of notes, where each row's term or clause is written. */
export function readOffShape(formula: Formula): TruthTableShape {
  return { ...fullTruthTable(formula).shape, noteLabel: "Reads as" };
}

/**
 * Reads the DNF of `formula` off its table (one term per true row), then its CNF (one clause per false row).
 *
 * Marks: focus = the row being read; settled = a true row whose term is in the DNF; change = a false row whose
 * clause is in the CNF; dim = rows that add nothing in the current pass.
 */
export function recordReadOff(formula: Formula): Timeline<TruthTableFrame> {
  const names = variablesOf(formula);
  const parts = tabulatedParts(formula);
  const rows = assignments(names);
  const shape = readOffShape(formula);
  const whole = shape.columns.at(-1)!.id;
  const values = rows.map((env) => [...names.map((name) => env[name]!), ...parts.map((part) => evaluate(part, env))]);
  const truth = rows.map((env) => evaluate(formula, env));
  const rec = createRecorder<TruthTableFrame>();
  const { dnf, cnf } = readOff(formula);
  const frame = (rowMarks: Record<number, VizMark>, notes: Record<number, string>, verdict?: TruthTableFrame["verdict"]) =>
    truthTableFrame(shape, { values, rowMarks, notes, columnMarks: { [whole]: "accent" }, ...(verdict ? { verdict } : {}) });

  rec.step(
    frame({}, {}),
    `The finished table of ${show(formula)}. It says exactly when the formula is true, so it can be turned back into a formula, in a fixed shape: first as an “or” of rows, then as an “and” of rules.`,
  );

  const dim = (keep: boolean) => Object.fromEntries(truth.flatMap((value, r) => (value === keep ? [] : [[r, "dim" as VizMark]])));
  const notes: Record<number, string> = {};
  const marks: Record<number, VizMark> = dim(true);
  truth.forEach((value, r) => {
    if (!value) return;
    notes[r] = minterm(rows[r]!);
    rec.step(
      frame({ ...marks, [r]: "focus" }, { ...notes }),
      `Row ${r + 1} is true. The term ${notes[r]} is true in this row and in no other, so it describes the row exactly.`,
    );
    marks[r] = "settled";
  });
  rec.step(
    frame(marks, { ...notes }),
    `Join the terms with ∨: the formula is true exactly when one of these rows is the current one. That is its disjunctive normal form (DNF), an “or” of “and”s: ${dnf}.`,
  );

  const cnfNotes: Record<number, string> = {};
  const cnfMarks: Record<number, VizMark> = dim(false);
  truth.forEach((value, r) => {
    if (value) return;
    cnfNotes[r] = maxterm(rows[r]!);
    rec.step(
      frame({ ...cnfMarks, [r]: "focus" }, { ...cnfNotes }),
      `Now the other way. Row ${r + 1} is false, so rule it out: ${cnfNotes[r]} is false in this row and true in every other.`,
    );
    cnfMarks[r] = "change";
  });
  rec.step(
    frame(cnfMarks, cnfNotes, { holds: true, text: `${truth.filter(Boolean).length} terms in the DNF, ${truth.filter((v) => !v).length} clauses in the CNF` }),
    `Join the clauses with ∧: each one rules out one false row, so together they leave exactly the true ones. That is the conjunctive normal form (CNF), an “and” of “or”s: ${cnf}.`,
  );
  return rec.done();
}
