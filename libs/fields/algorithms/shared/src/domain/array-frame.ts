import type { VizMark } from "@cs/visualization";

/**
 * The frame type for anything that operates on a list: sorting, searching,
 * two-pointer techniques, sliding windows…
 *
 * Items keep a stable `id` so a renderer can animate an item moving to a new
 * index instead of redrawing values in place.
 */
export interface ArrayItem {
  id: string;
  value: number;
}

export interface ArrayPointer {
  /** Short label drawn under the item, e.g. "i", "lo", "mid". */
  label: string;
  index: number;
}

export interface ArrayFrame {
  items: ArrayItem[];
  /** Visual state per item id. Unlisted items are idle. */
  marks: Record<string, VizMark>;
  pointers: ArrayPointer[];
  /** Inclusive [start, end] range still "in play"; items outside are dimmed. */
  range?: [number, number];
  /** How items are drawn: bars (default), or bubbles that lift while they are being carried. */
  view?: "bars" | "bubbles";
}

/** Build the initial frame from plain values. */
export function arrayFrame(values: readonly number[], view?: ArrayFrame["view"]): ArrayFrame {
  return {
    items: values.map((value, index) => ({ id: `i${index}`, value })),
    marks: {},
    pointers: [],
    ...(view && { view }),
  };
}

/* Small, pure helpers so lesson code reads like the algorithm, not like bookkeeping. */

export function swapItems(frame: ArrayFrame, a: number, b: number): void {
  const items = frame.items;
  const tmp = items[a]!;
  items[a] = items[b]!;
  items[b] = tmp;
}

export function markAt(frame: ArrayFrame, indices: readonly number[], mark: VizMark): void {
  for (const index of indices) {
    const item = frame.items[index];
    if (item) frame.marks[item.id] = mark;
  }
}

export function clearMarks(frame: ArrayFrame, keep: readonly VizMark[] = ["settled"]): void {
  for (const [id, mark] of Object.entries(frame.marks)) {
    if (!keep.includes(mark)) delete frame.marks[id];
  }
}

export function valuesOf(frame: ArrayFrame): number[] {
  return frame.items.map((item) => item.value);
}
