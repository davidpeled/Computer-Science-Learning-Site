import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  assignments,
  classify,
  evaluate,
  fullTruthTable,
  lineOf,
  show,
  showAssignment,
  tabulatedParts,
  tf,
  truthCellKey,
  truthTableFrame,
  variablesOf,
  type Formula,
  type TruthCell,
  type TruthTableFrame,
  type TruthTableShape,
  type TruthVerdict,
} from "@cs/logic-shared";
import { TABLE_SOURCE } from "./source";

const line = (needle: string) => lineOf(TABLE_SOURCE, needle);

export const TABLE_LINES = {
  loop: line("for (let i = 0;"),
  env: line("env[name] ="),
  value: line("rows.push"),
  classify: line("function classify"),
  tautology: line('return "tautology"'),
  satisfiable: line('return "satisfiable"'),
  contradiction: line('return "contradiction"'),
} as const;

/** The verdict in words, with how many rows make the formula true. */
export function verdictOf(formula: Formula): TruthVerdict {
  const rows = assignments(variablesOf(formula));
  const count = rows.filter((env) => evaluate(formula, env)).length;
  switch (classify(formula)) {
    case "tautology":
      return { holds: true, text: `A tautology: true in all ${rows.length} rows` };
    case "contradiction":
      return { holds: false, text: `A contradiction: false in all ${rows.length} rows` };
    case "contingent":
      return { holds: false, text: `Satisfiable, not a tautology: true in ${count} of ${rows.length} rows` };
  }
}

/** The shape of a formula's table: the variables, its parts, the whole formula last. */
export const tableShape = (formula: Formula): TruthTableShape => fullTruthTable(formula).shape;

/**
 * Builds the truth table of `formula` the way truthTable does: one row per assignment, counting in binary.
 * The first row is filled one part at a time, inner parts first; every later row in one step.
 *
 * Marks: focus = the row being filled; change = the cell just filled; settled = a row where the whole formula is
 * true, at the end; focus on the last column = a row where it is false (a counterexample), at the end.
 */
export function recordTable(formula: Formula): Timeline<TruthTableFrame> {
  const { shape, values } = fullTruthTable(formula);
  const names = variablesOf(formula);
  const parts = tabulatedParts(formula);
  const rows = assignments(names);
  const whole = shape.columns.at(-1)!.id;
  const rec = createRecorder<TruthTableFrame>();
  const filled: TruthCell[][] = values.map((row) => row.map((cell, c) => (c < names.length ? cell : null)));
  const snapshot = () => filled.map((row) => [...row]);
  const partColumns = shape.columns.slice(names.length);

  rec.step(
    truthTableFrame(shape, { values: snapshot(), columnMarks: Object.fromEntries(names.map((name) => [name, "focus" as VizMark])) }),
    `${show(formula)} has ${names.length} ${names.length === 1 ? "variable" : "variables"}, so its table has 2${sup(names.length)} = ${rows.length} rows, one for every way to set them. Counting in binary from ${names.map(() => "F").join(" ")} to ${names.map(() => "T").join(" ")} lists each one exactly once.`,
    TABLE_LINES.env,
  );

  rows.forEach((env, r) => {
    if (r === 0) {
      parts.forEach((part, p) => {
        filled[r]![names.length + p] = evaluate(part, env);
        const first = p === 0 ? `Row 1 is ${showAssignment(env)}. Fill the parts inner first, each from the cells to its left: ` : "";
        rec.step(
          truthTableFrame(shape, { values: snapshot(), rowMarks: { [r]: "focus" }, cellMarks: { [truthCellKey(r, partColumns[p]!.id)]: "change" } }),
          `${first}${show(part)} is ${tf(evaluate(part, env))}.`,
          TABLE_LINES.value,
        );
      });
      return;
    }
    filled[r] = [...values[r]!];
    const value = evaluate(formula, env);
    rec.step(
      truthTableFrame(shape, { values: snapshot(), rowMarks: { [r]: "focus" }, cellMarks: { [truthCellKey(r, whole)]: "change" } }),
      `Row ${r + 1}: ${showAssignment(env)}. The parts give ${parts.map((part) => tf(evaluate(part, env))).join(", ")}, so the formula is ${tf(value)}.`,
      TABLE_LINES.value,
    );
  });

  const verdict = verdictOf(formula);
  const kind = classify(formula);
  const cellMarks = Object.fromEntries(rows.map((env, r) => [truthCellKey(r, whole), (evaluate(formula, env) ? "settled" : "focus") as VizMark]));
  const why =
    kind === "tautology"
      ? "No assignment makes it false, so it is true whatever its variables mean: a law of logic."
      : kind === "contradiction"
        ? "No assignment makes it true: it can never hold, whatever the variables mean."
        : "Some rows make it true, so it is satisfiable. The rows that make it false are counterexamples: assignments where it fails.";
  rec.step(
    truthTableFrame(shape, { values, cellMarks, columnMarks: { [whole]: "accent" }, verdict }),
    `Read the last column. ${why}`,
    kind === "tautology" ? TABLE_LINES.tautology : kind === "contradiction" ? TABLE_LINES.contradiction : TABLE_LINES.satisfiable,
  );
  return rec.done();
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => String(n).split("").map((digit) => SUPERSCRIPT[Number(digit)]).join("");
