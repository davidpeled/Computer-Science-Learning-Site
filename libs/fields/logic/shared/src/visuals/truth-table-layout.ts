/**
 * Limits and cell text for the truth table renderer. Single source of truth:
 *
 *  - the site's TruthTableView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same table and accept the same sizes.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export const` declarations (the build
 * strips the `export` keywords). Every top-level name is prefixed (TRUTH_, truth) because the kit inlines
 * all geometry files into one scope.
 */

/** Columns, input columns included. A wider table no longer fits a phone. */
export const TRUTH_MAX_COLUMNS = 8;
/** Rows: four variables. */
export const TRUTH_MAX_ROWS = 16;
/** Longest column title, such as "(p → q) ∧ p". */
export const TRUTH_LABEL_MAX = 18;
/** Longest text in one cell (a truth value is one letter; a domain element can be a short word). */
export const TRUTH_CELL_MAX = 6;
/** Longest note at the end of a row, such as "p ∧ ¬q". */
export const TRUTH_NOTE_MAX = 24;

/** What a cell shows: T or F for a truth value, the text itself otherwise, nothing while it is still blank. */
export function truthCellText(value: boolean | string | null | undefined): string {
  if (value === true) return "T";
  if (value === false) return "F";
  return value == null ? "" : value;
}

/** What a screen reader hears for a cell: true and false in words. */
export function truthCellSpoken(value: boolean | string | null | undefined): string {
  if (value === true) return "true";
  if (value === false) return "false";
  return value == null || value === "" ? "blank" : value;
}

/** The key of one cell in a frame's cell marks: its row (from 0) and its column's id. */
export function truthCellKey(row: number, column: string): string {
  return row + ":" + column;
}
