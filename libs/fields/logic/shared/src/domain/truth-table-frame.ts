import type { VizMark } from "@cs/visualization";
import { TRUTH_CELL_MAX, TRUTH_LABEL_MAX, TRUTH_MAX_COLUMNS, TRUTH_MAX_ROWS, TRUTH_NOTE_MAX, truthCellKey } from "../visuals/truth-table-layout";
import { assignments, evaluate, show, subformulas, variablesOf, type Formula } from "./formula";

/**
 * The frame type for tables of truth values: a truth table, two formulas compared column by column, or a
 * predicate checked element by element of a domain.
 *
 * The table's *shape* (its columns and how many rows it has) never changes during a lesson. Every step
 * only fills in cells, marks cells, rows or columns, hides what is not there yet, notes something at the
 * end of a row and, at the end, gives a verdict in words.
 */
export interface TruthColumn {
  id: string;
  /** The column title: a variable, a formula such as "p → q", or "x". */
  label: string;
  /** An input column (a variable, or a domain element): drawn left of a rule, apart from the computed ones. */
  input?: boolean;
}

export interface TruthTableShape {
  columns: TruthColumn[];
  rows: number;
  /** The title of a column of notes after the last one, such as "Clause". Leave out for no notes. */
  noteLabel?: string;
}

/** A truth value, a short text (a domain element, a name), or null for a cell that is still blank. */
export type TruthCell = boolean | string | null;

export interface TruthVerdict {
  /** The claim holds (a tautology, equivalent, satisfiable, true for every x) or not. */
  holds: boolean;
  /** The verdict in words, such as "A tautology". Color never says it alone. */
  text: string;
}

export interface TruthTableFrame {
  /** values[row][column], in the shape's column order. */
  values: TruthCell[][];
  /** Marks on whole rows: the row being worked on, a row that makes the formula true. */
  rowMarks: Record<number, VizMark>;
  /** Marks on single cells, by truthCellKey(row, columnId). They win over the row's mark. */
  cellMarks: Record<string, VizMark>;
  /** Marks on column titles. */
  columnMarks: Record<string, VizMark>;
  /** Columns not shown yet (they keep their place). */
  hiddenColumns: string[];
  /** Rows not shown yet (they keep their place). */
  hiddenRows: number[];
  /** Short notes at the end of rows, under the shape's noteLabel. */
  notes: Record<number, string>;
  verdict?: TruthVerdict;
}

/** A frame for `shape` with every cell blank, unless `init` says otherwise. */
export function truthTableFrame(shape: TruthTableShape, init: Partial<TruthTableFrame> = {}): TruthTableFrame {
  return {
    values: Array.from({ length: shape.rows }, () => shape.columns.map(() => null)),
    rowMarks: {},
    cellMarks: {},
    columnMarks: {},
    hiddenColumns: [],
    hiddenRows: [],
    notes: {},
    ...init,
  };
}

/** Builds a shape and checks it fits the renderer, with the limits the visualizer kit uses too. */
export function defineTruthTable(columns: TruthColumn[], rows: number, noteLabel?: string): TruthTableShape {
  if (columns.length === 0 || columns.length > TRUTH_MAX_COLUMNS) throw new Error(`A truth table has 1 to ${TRUTH_MAX_COLUMNS} columns, not ${columns.length}.`);
  if (rows < 1 || rows > TRUTH_MAX_ROWS) throw new Error(`A truth table has 1 to ${TRUTH_MAX_ROWS} rows, not ${rows}.`);
  const ids = new Set<string>();
  for (const column of columns) {
    if (ids.has(column.id)) throw new Error(`Duplicate column id "${column.id}".`);
    ids.add(column.id);
    if (!column.label || column.label.length > TRUTH_LABEL_MAX) throw new Error(`Column title "${column.label}" must be 1 to ${TRUTH_LABEL_MAX} characters.`);
  }
  return noteLabel ? { columns, rows, noteLabel } : { columns, rows };
}

/** Throws when a frame does not fit its shape: a lesson's test runs it on every step. */
export function checkTruthTableFrame(shape: TruthTableShape, frame: TruthTableFrame): void {
  const ids = new Set(shape.columns.map((column) => column.id));
  if (frame.values.length !== shape.rows) throw new Error(`The frame has ${frame.values.length} rows, the table ${shape.rows}.`);
  for (const row of frame.values) {
    if (row.length !== shape.columns.length) throw new Error("A row has the wrong number of cells.");
    for (const cell of row) if (typeof cell === "string" && cell.length > TRUTH_CELL_MAX) throw new Error(`Cell "${cell}" is longer than ${TRUTH_CELL_MAX} characters.`);
  }
  const inRange = (row: number) => Number.isInteger(row) && row >= 0 && row < shape.rows;
  for (const key of [...Object.keys(frame.rowMarks), ...Object.keys(frame.notes), ...frame.hiddenRows.map(String)]) {
    if (!inRange(Number(key))) throw new Error(`Row ${key} does not exist.`);
  }
  for (const key of Object.keys(frame.cellMarks)) {
    const [row, column] = [Number(key.slice(0, key.indexOf(":"))), key.slice(key.indexOf(":") + 1)];
    if (!inRange(row) || !ids.has(column)) throw new Error(`Cell "${key}" does not exist.`);
  }
  for (const id of [...Object.keys(frame.columnMarks), ...frame.hiddenColumns]) if (!ids.has(id)) throw new Error(`Column "${id}" does not exist.`);
  for (const note of Object.values(frame.notes)) if (note.length > TRUTH_NOTE_MAX) throw new Error(`Note "${note}" is longer than ${TRUTH_NOTE_MAX} characters.`);
  if (Object.keys(frame.notes).length > 0 && !shape.noteLabel) throw new Error("The frame has notes, but the table has no note column.");
}

/** The cell at `row` in the column `id`. */
export function cellOf(shape: TruthTableShape, frame: TruthTableFrame, row: number, id: string): TruthCell {
  return frame.values[row]![shape.columns.findIndex((column) => column.id === id)]!;
}

export { truthCellKey };

/* ─────────────────────────── From a formula ────────────────────────── */

/** The parts of a formula a table has room for: the outermost ones, so the whole formula is always the last column. */
export function tabulatedParts(formula: Formula): Formula[] {
  const room = TRUTH_MAX_COLUMNS - variablesOf(formula).length;
  if (room < 1) throw new Error(`A truth table has room for ${TRUTH_MAX_COLUMNS - 1} variables at most.`);
  return subformulas(formula).slice(-room);
}

/** A column title for a formula: spaced when it fits, packed when that is what fits. */
export function columnLabel(formula: Formula): string {
  const spaced = show(formula);
  if (spaced.length <= TRUTH_LABEL_MAX) return spaced;
  const packed = show(formula, true);
  if (packed.length <= TRUTH_LABEL_MAX) return packed;
  throw new Error(`"${packed}" is too long for a column title: keep a formula under ${TRUTH_LABEL_MAX} characters.`);
}

/**
 * The columns of a formula's truth table: its variables, then its parts with a connective, inner ones first and
 * the whole formula last. Column ids are "f0", "f1", ...: the index in `tabulatedParts`.
 */
export function formulaColumns(formula: Formula): TruthColumn[] {
  return [
    ...variablesOf(formula).map((name) => ({ id: name, label: name, input: true })),
    ...tabulatedParts(formula).map((part, index) => ({ id: `f${index}`, label: columnLabel(part) })),
  ];
}

/** The complete truth table of a formula, every cell filled: what a lesson's last step shows. */
export function fullTruthTable(formula: Formula): { shape: TruthTableShape; values: TruthCell[][] } {
  const parts = tabulatedParts(formula);
  const names = variablesOf(formula);
  const rows = assignments(names);
  const shape = defineTruthTable(formulaColumns(formula), rows.length);
  const values = rows.map((env) => [...names.map((name) => env[name]!), ...parts.map((part) => evaluate(part, env))]);
  return { shape, values };
}
