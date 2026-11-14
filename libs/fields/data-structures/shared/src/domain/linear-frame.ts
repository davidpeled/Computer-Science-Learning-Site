import type { VizMark } from "@cs/visualization";

/**
 * The frame type for structures that hand items out in a fixed order: stack and queue.
 *
 * Every item lives in exactly one place: still `waiting` to be added, inside the
 * structure (`items`), or already taken out (`done`). Items keep a stable `id`, so a
 * renderer can move one from a place to the next instead of redrawing it.
 *
 * `items` is ordered by arrival: the first element arrived first. For a stack the last
 * element is the top. For a queue the first element is the front and the last is the back.
 */
export type LinearKind = "stack" | "queue";

export interface LinearItem {
  id: string;
  /** Short text drawn on the pancake or the person, such as "A". */
  label: string;
}

export interface LinearFrame {
  /** Next to be added first. */
  waiting: LinearItem[];
  items: LinearItem[];
  /** In the order they were taken out. */
  done: LinearItem[];
  marks: Record<string, VizMark>;
}

/** The starting frame: everything waiting, nothing in the structure. */
export function linearFrame(labels: readonly string[]): LinearFrame {
  return {
    waiting: labels.map((label, index) => ({ id: `i${index}`, label })),
    items: [],
    done: [],
    marks: {},
  };
}

export function clearLinearMarks(frame: LinearFrame, keep: readonly VizMark[] = []): void {
  for (const [id, mark] of Object.entries(frame.marks)) {
    if (!keep.includes(mark)) delete frame.marks[id];
  }
}

/** push / enqueue: the next waiting item joins at the end of `items`. Returns it, or undefined when none is waiting. */
export function addNext(frame: LinearFrame): LinearItem | undefined {
  const item = frame.waiting.shift();
  if (item) frame.items.push(item);
  return item;
}

/** The item that leaves next: the top of a stack, the front of a queue. */
export function nextOut(frame: Pick<LinearFrame, "items">, kind: LinearKind): LinearItem | undefined {
  return kind === "stack" ? frame.items.at(-1) : frame.items[0];
}

/** pop / dequeue: takes the next item out and records it in `done`. Returns it, or undefined when empty. */
export function removeNext(frame: LinearFrame, kind: LinearKind): LinearItem | undefined {
  const item = kind === "stack" ? frame.items.pop() : frame.items.shift();
  if (item) frame.done.push(item);
  return item;
}

export type LinearAction = "add" | "remove" | "peek";

/**
 * One user-visible operation on a copy of the frame: marks are cleared, then the item that was
 * added or removed is marked `change`, or the item that was peeked at `focus`.
 * `item` is undefined when there was nothing to do (nothing waiting, or the structure is empty).
 * Used by both the recorded timelines and the lesson's playground.
 */
export function applyAction(frame: LinearFrame, kind: LinearKind, action: LinearAction): { frame: LinearFrame; item: LinearItem | undefined } {
  const next = structuredClone(frame);
  clearLinearMarks(next);
  const item = action === "add" ? addNext(next) : action === "remove" ? removeNext(next, kind) : nextOut(next, kind);
  if (item) next.marks[item.id] = action === "peek" ? "focus" : "change";
  return { frame: next, item };
}

/** Every item of the frame in a stable order (by id), so a renderer's DOM order never changes when items move. */
export function itemsById(frame: LinearFrame): LinearItem[] {
  return [...frame.waiting, ...frame.items, ...frame.done].sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

export function idsOf(items: readonly LinearItem[]): string[] {
  return items.map((item) => item.id);
}

/** "A, B, C", or "none". Used for screen reader descriptions. */
export function labelList(items: readonly LinearItem[]): string {
  return items.length ? items.map((item) => item.label).join(", ") : "none";
}
