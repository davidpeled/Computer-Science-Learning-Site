import { defineTrace, type TraceShape } from "@cs/visualization";

/** Columns for moments in time, numbered from 1: `t1`, `t2` and so on. Time runs from left to right. */
export const timeColumns = (count: number) => Array.from({ length: count }, (_, i) => ({ id: `t${i + 1}`, label: String(i + 1) }));

/** A table with one row per worker or shared value and one column per moment, the picture most of this field uses. */
export function timeTable(corner: string, rows: readonly (readonly [id: string, label: string])[], count: number, parts: Omit<TraceShape, "table"> = {}): TraceShape {
  return defineTrace({ ...parts, table: { corner, columns: timeColumns(count), rows: rows.map(([id, label]) => ({ id, label })) } });
}
