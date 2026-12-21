import type { VizMark } from "@cs/visualization";
import {
  TRACE_ACTION_MAX,
  TRACE_CELL_MAX,
  TRACE_GROUP_MAX,
  TRACE_HEAD_MAX,
  TRACE_LABEL_MAX,
  TRACE_LINE_MAX,
  TRACE_MAX_COLUMNS,
  TRACE_MAX_ROWS,
  TRACE_NOTE_MAX,
  TRACE_OUTPUT_MAX,
  TRACE_STACK_MAX,
  TRACE_SYMBOL_MAX,
  TRACE_TAPE_MAX,
  traceCellKey,
  traceCellSpoken,
} from "../visuals/trace-layout";

/**
 * The frame type of the Compilation field: the **trace** of a compiler pass, drawn the way the textbook draws it.
 * Up to four parts, each optional, and which parts there are never changes during a lesson:
 *
 *  - a **stack** (a parser's stack, the run-time stack of activation records), bottom first;
 *  - an **input** tape (the characters a lexer reads, the tokens a parser reads), with the reading head under the
 *    next cell and named runs of cells under it (the lexemes, with their token's name);
 *  - a **table** with fixed row and column titles (an LL(1) or SLR parse table, FIRST and FOLLOW sets, a symbol
 *    table, live variables per block), whose cells fill in step by step;
 *  - an **output** list that grows (the tokens found, the productions used, the instructions emitted).
 *
 * Above them, the **action** the pass takes now ("shift", "reduce by E → E + T") and, at the end, a **verdict**
 * in words. A step only changes the contents and the marks; the table's titles stay put.
 */
export interface TraceHeader {
  /** Letters, digits, _ and -: the key of the row or column in marks. */
  id: string;
  /** Drawn as the title, such as "id", "E'", "FIRST" or "B1". */
  label: string;
}

export interface TraceTableShape {
  /** Shown above the table, such as "Parse table". */
  label?: string;
  /** The text in the top-left corner, over the row titles, such as "State". */
  corner?: string;
  columns: TraceHeader[];
  rows: TraceHeader[];
}

export interface TraceShape {
  table?: TraceTableShape;
  /** Draw a stack, under this title. `vertical` stacks it upwards (activation records); by default it runs left to right, top at the right, as in a parser's trace. */
  stack?: { label: string; vertical?: boolean };
  input?: { label: string };
  /** `start` numbers the lines from it (100, as the textbook numbers three-address code); 1 by default. */
  output?: { label: string; start?: number };
}

export interface TraceStackCell {
  /** The symbol or record, such as "E", "5" or "fact(2)". */
  text: string;
  /** A short second line, such as an activation record's fields "n = 2". */
  note?: string;
}

export interface TraceStackFrame {
  /** Bottom first: the last cell is the top. */
  cells: TraceStackCell[];
  /** Marks per cell index (0 is the bottom). */
  marks?: Partial<Record<number, VizMark>>;
}

/** A bracket under a run of input cells, such as a lexeme and its token's name. Cells `from` to `to`, inclusive. */
export interface TraceGroup {
  from: number;
  to: number;
  label: string;
  mark?: VizMark;
}

export interface TraceInputFrame {
  cells: string[];
  /** The next cell to read. `cells.length` means everything has been read. Leave out for no head. */
  head?: number;
  marks?: Partial<Record<number, VizMark>>;
  groups?: TraceGroup[];
}

export interface TraceTableFrame {
  /** values[row][column], in the shape's order; null for a cell not filled yet. */
  values: (string | null)[][];
  /** Marks on single cells, keyed traceCellKey(rowId, columnId). They win over the row's mark. */
  cellMarks?: Partial<Record<string, VizMark>>;
  rowMarks?: Partial<Record<string, VizMark>>;
  columnMarks?: Partial<Record<string, VizMark>>;
}

export interface TraceOutputFrame {
  lines: string[];
  marks?: Partial<Record<number, VizMark>>;
}

export interface TraceAction {
  /** What the pass does now, in a few words: "shift", "reduce by T → F", "emit t1 = b * c". */
  text: string;
  mark?: VizMark;
}

export interface TraceVerdict {
  /** The input is accepted, the program type-checks, the analysis has converged. */
  holds: boolean;
  /** The verdict in words, such as "Accepted". Color never says it alone. */
  text: string;
}

export interface TraceFrame {
  stack?: TraceStackFrame;
  input?: TraceInputFrame;
  table?: TraceTableFrame;
  output?: TraceOutputFrame;
  action?: TraceAction;
  verdict?: TraceVerdict;
}

const ID = /^[A-Za-z0-9_-]+$/;

/** Builds a shape and checks it fits the renderer, with the limits the visualizer kit uses too. */
export function defineTrace(shape: TraceShape): TraceShape {
  const { table } = shape;
  if (table) {
    if (table.columns.length === 0 || table.columns.length > TRACE_MAX_COLUMNS) throw new Error(`A table has 1 to ${TRACE_MAX_COLUMNS} columns, not ${table.columns.length}.`);
    if (table.rows.length === 0 || table.rows.length > TRACE_MAX_ROWS) throw new Error(`A table has 1 to ${TRACE_MAX_ROWS} rows, not ${table.rows.length}.`);
    for (const list of [table.columns, table.rows]) {
      const ids = new Set<string>();
      for (const header of list) {
        if (!ID.test(header.id)) throw new Error(`Header id "${header.id}" must be letters, digits, _ and -.`);
        if (ids.has(header.id)) throw new Error(`Duplicate header id "${header.id}".`);
        ids.add(header.id);
        if (!header.label || header.label.length > TRACE_HEAD_MAX) throw new Error(`Header "${header.label}" must be 1 to ${TRACE_HEAD_MAX} characters.`);
      }
    }
    for (const text of [table.label, table.corner]) if (text !== undefined && text.length > TRACE_LABEL_MAX) throw new Error(`"${text}" is longer than ${TRACE_LABEL_MAX} characters.`);
  }
  for (const part of [shape.stack, shape.input, shape.output]) {
    if (part && (!part.label || part.label.length > TRACE_LABEL_MAX)) throw new Error(`Part title "${part.label}" must be 1 to ${TRACE_LABEL_MAX} characters.`);
  }
  if (shape.output?.start !== undefined && (!Number.isInteger(shape.output.start) || shape.output.start < 0)) throw new Error("Output lines are numbered from a whole number.");
  if (!table && !shape.stack && !shape.input && !shape.output) throw new Error("A trace needs at least one part: a stack, an input, a table or an output.");
  return shape;
}

/** An empty table for `shape`: every cell null. */
export function emptyTable(shape: TraceShape): (string | null)[][] {
  const table = shape.table;
  if (!table) throw new Error("This trace has no table.");
  return table.rows.map(() => table.columns.map(() => null));
}

function checkMarks(marks: Partial<Record<string | number, VizMark>> | undefined, ok: (key: string) => boolean, what: string): void {
  for (const key of Object.keys(marks ?? {})) if (!ok(key)) throw new Error(`Mark on ${what} "${key}", which does not exist.`);
}

/** Throws when a frame does not fit its shape: a lesson's test runs it on every step. */
export function checkTraceFrame(shape: TraceShape, frame: TraceFrame): void {
  const parts = ["stack", "input", "table", "output"] as const;
  for (const part of parts) {
    if (frame[part] && !shape[part]) throw new Error(`The frame has a ${part}, but the trace has none.`);
    if (!frame[part] && shape[part]) throw new Error(`The trace has a ${part}: every step must say what is in it.`);
  }
  const { stack, input, table, output, action } = frame;
  if (stack) {
    if (stack.cells.length > TRACE_STACK_MAX) throw new Error(`The stack has room for ${TRACE_STACK_MAX} cells at most.`);
    for (const cell of stack.cells) {
      if (!cell.text || cell.text.length > TRACE_SYMBOL_MAX) throw new Error(`Stack cell "${cell.text}" must be 1 to ${TRACE_SYMBOL_MAX} characters.`);
      if (cell.note !== undefined && cell.note.length > TRACE_NOTE_MAX) throw new Error(`Stack note "${cell.note}" is longer than ${TRACE_NOTE_MAX} characters.`);
    }
    checkMarks(stack.marks, (key) => Number(key) >= 0 && Number(key) < stack.cells.length, "stack cell");
  }
  if (input) {
    if (input.cells.length > TRACE_TAPE_MAX) throw new Error(`The input has room for ${TRACE_TAPE_MAX} cells at most.`);
    for (const cell of input.cells) if (!cell || cell.length > TRACE_SYMBOL_MAX) throw new Error(`Input cell "${cell}" must be 1 to ${TRACE_SYMBOL_MAX} characters.`);
    if (input.head !== undefined && (input.head < 0 || input.head > input.cells.length)) throw new Error(`Head ${input.head} is off the input.`);
    checkMarks(input.marks, (key) => Number(key) >= 0 && Number(key) < input.cells.length, "input cell");
    for (const group of input.groups ?? []) {
      if (group.from < 0 || group.to < group.from || group.to >= input.cells.length) throw new Error(`Group "${group.label}" covers cells that do not exist.`);
      if (!group.label || group.label.length > TRACE_GROUP_MAX) throw new Error(`Group label "${group.label}" must be 1 to ${TRACE_GROUP_MAX} characters.`);
    }
  }
  if (table) {
    const t = shape.table!;
    if (table.values.length !== t.rows.length) throw new Error(`The frame has ${table.values.length} rows, the table ${t.rows.length}.`);
    for (const row of table.values) {
      if (row.length !== t.columns.length) throw new Error("A table row has the wrong number of cells.");
      for (const cell of row) if (cell !== null && cell.length > TRACE_CELL_MAX) throw new Error(`Cell "${cell}" is longer than ${TRACE_CELL_MAX} characters.`);
    }
    const rows = new Set(t.rows.map((row) => row.id));
    const columns = new Set(t.columns.map((column) => column.id));
    checkMarks(table.rowMarks, (key) => rows.has(key), "row");
    checkMarks(table.columnMarks, (key) => columns.has(key), "column");
    checkMarks(
      table.cellMarks,
      (key) => {
        const at = key.indexOf(":");
        return at > 0 && rows.has(key.slice(0, at)) && columns.has(key.slice(at + 1));
      },
      "cell",
    );
  }
  if (output) {
    if (output.lines.length > TRACE_OUTPUT_MAX) throw new Error(`The output has room for ${TRACE_OUTPUT_MAX} lines at most.`);
    for (const line of output.lines) if (!line || line.length > TRACE_LINE_MAX) throw new Error(`Output line "${line}" must be 1 to ${TRACE_LINE_MAX} characters.`);
    checkMarks(output.marks, (key) => Number(key) >= 0 && Number(key) < output.lines.length, "output line");
  }
  if (action && (!action.text || action.text.length > TRACE_ACTION_MAX)) throw new Error(`Action "${action.text}" must be 1 to ${TRACE_ACTION_MAX} characters.`);
}

/** The cell of a table at a row id and a column id. */
export function traceCell(shape: TraceShape, frame: TraceFrame, row: string, column: string): string | null {
  const t = shape.table!;
  return frame.table!.values[t.rows.findIndex((r) => r.id === row)]![t.columns.findIndex((c) => c.id === column)]!;
}

/** A sentence for screen readers: every part, in the order it is drawn. */
export function describeTrace(shape: TraceShape, frame: TraceFrame): string {
  const parts: string[] = [];
  if (frame.action) parts.push(`Action: ${frame.action.text}.`);
  if (frame.stack && shape.stack) {
    const cells = [...frame.stack.cells].reverse().map((cell) => (cell.note ? `${cell.text} (${cell.note})` : cell.text));
    parts.push(`${shape.stack.label}, top first: ${cells.length ? cells.join(", ") : "empty"}.`);
  }
  if (frame.input && shape.input) {
    const { cells, head } = frame.input;
    parts.push(`${shape.input.label}: ${cells.length ? cells.join(" ") : "empty"}.`);
    if (head !== undefined) parts.push(head >= cells.length ? "All of it has been read." : `Next to read: position ${head + 1}, ${cells[head]}.`);
    for (const group of frame.input.groups ?? []) parts.push(`${cells.slice(group.from, group.to + 1).join("")} is ${group.label}.`);
  }
  if (frame.table && shape.table) {
    const t = shape.table;
    const filled = t.rows.flatMap((row, r) =>
      t.columns.flatMap((column, c) => {
        const value = frame.table!.values[r]![c];
        return value === null || value === undefined || value === "" ? [] : [`${row.label}, ${column.label}: ${traceCellSpoken(value)}`];
      }),
    );
    parts.push(`${t.label ?? "Table"}: ${filled.length ? filled.join("; ") : "nothing filled yet"}.`);
  }
  if (frame.output && shape.output) {
    parts.push(`${shape.output.label}: ${frame.output.lines.length ? frame.output.lines.join("; ") : "nothing yet"}.`);
  }
  if (frame.verdict) parts.push(`${frame.verdict.text}.`);
  return parts.join(" ");
}

export { traceCellKey };

/** Input cells after `read` of them: the head under the next one, the one just read in `focus`, the ones before `dim`. */
export function readInput(cells: string[], read: number, groups?: TraceGroup[]): TraceInputFrame {
  const marks: Partial<Record<number, VizMark>> = {};
  for (let i = 0; i < read && i < cells.length; i++) marks[i] = i === read - 1 ? "focus" : "dim";
  return groups ? { cells, head: read, marks, groups } : { cells, head: read, marks };
}
