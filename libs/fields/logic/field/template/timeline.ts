import { createRecorder, type Timeline } from "@cs/visualization";
import { fullTruthTable, parseFormula, truthTableFrame, type Formula, type TruthCell, type TruthTableFrame } from "@cs/__FIELD__-shared";

/** The formula the lesson tabulates. */
export const FORMULA = parseFormula("p → q");

/** Its table: the variables, then every part with a connective, the whole formula last. It never changes during the lesson. */
export const TABLE = fullTruthTable(FORMULA).shape;

/**
 * Record the lesson as steps: each one fills cells, marks rows, cells or columns and, at the end, says the
 * verdict in words. Compute the values with real code (evaluate from @cs/__FIELD__-shared, or the lesson's own
 * algorithm) so the steps come from the run, not from hand-written frames.
 *
 * Marks: "focus" = the row being worked on; "change" = the cell just filled; "settled" = a row that makes the
 * formula true; "dim" = out of play.
 */
export function recordTable(formula: Formula): Timeline<TruthTableFrame> {
  const { shape, values } = fullTruthTable(formula);
  const rec = createRecorder<TruthTableFrame>();
  const filled: TruthCell[][] = values.map((row) => row.map(() => null));
  rec.step(truthTableFrame(shape, { values: filled.map((row) => [...row]) }), "TODO: the empty table, one row per assignment.");
  values.forEach((row, index) => {
    filled[index] = [...row];
    rec.step(truthTableFrame(shape, { values: filled.map((cells) => [...cells]), rowMarks: { [index]: "focus" } }), `TODO: row ${index + 1}.`);
  });
  rec.step(truthTableFrame(shape, { values, verdict: { holds: true, text: "TODO: the verdict" } }), "TODO: the payoff, in words.");
  return rec.done();
}
