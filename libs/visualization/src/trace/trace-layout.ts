/**
 * Limits and keys for the trace renderer. Single source of truth:
 *
 *  - the site's TraceView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same trace and accept the same sizes.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export const` declarations (the build
 * strips the `export` keywords). Every top-level name is prefixed (TRACE_, trace) because the kit inlines
 * all geometry files into one scope.
 */

/** Columns of the table, not counting the row titles: an SLR table for the expression grammar has 9 (6 ACTION, 3 GOTO). */
export const TRACE_MAX_COLUMNS = 9;
/** Rows of the table: the 12 states of that SLR table. */
export const TRACE_MAX_ROWS = 12;
/** Longest row or column title, such as "Instruction" or "FOLLOW". */
export const TRACE_HEAD_MAX = 12;
/** Longest text in one table cell, such as "E' → + T E'" or "if i > n goto 7". */
export const TRACE_CELL_MAX = 18;
/** Cells on the input tape, and the longest text in one of them (a token such as "id" or a lexeme such as "rate"). */
export const TRACE_TAPE_MAX = 16;
export const TRACE_SYMBOL_MAX = 8;
/** Longest label of a run of input cells (a token's name, such as "num"). */
export const TRACE_GROUP_MAX = 8;
/** Cells on the stack, and the longest note under one (an activation record's fields, "n = 2, ret ?"). */
export const TRACE_STACK_MAX = 12;
export const TRACE_NOTE_MAX = 22;
/** Lines of output, and the longest one ("t3 = position + t2", "E' → + T E'"). */
export const TRACE_OUTPUT_MAX = 14;
export const TRACE_LINE_MAX = 32;
/** The longest action, such as "reduce by E → E + T". */
export const TRACE_ACTION_MAX = 40;
/** The longest part title, such as "Input" or "Symbol table". */
export const TRACE_LABEL_MAX = 20;

/** The key of one table cell in a frame's cell marks: its row id and its column id. */
export function traceCellKey(row: string, column: string): string {
  return row + ":" + column;
}

/** What a screen reader hears for a table cell: "blank" for one not filled yet. */
export function traceCellSpoken(value: string | null | undefined): string {
  return value == null || value === "" ? "blank" : value;
}

/**
 * Where to scroll a table that is wider than its box, so that the cell a step is about can be seen beside the row
 * titles, which stay in place. Leaves the scroll position alone when the cell is in view already.
 */
export function traceScrollLeft(scrollLeft: number, boxWidth: number, titleWidth: number, cellLeft: number, cellRight: number): number {
  if (cellLeft < scrollLeft + titleWidth) return Math.max(0, cellLeft - titleWidth);
  if (cellRight > scrollLeft + boxWidth) return cellRight - boxWidth;
  return scrollLeft;
}
