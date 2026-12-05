import { createRecorder, type Recorder, type Timeline, type VizMark } from "@cs/visualization";
import { branch, defineTree, lineOf, treeFrame, type TreeFrame } from "@cs/data-structures-shared";
import { SOURCE } from "./source";

/** How many slots the lesson's heap has room for: a complete tree of three rows. */
export const CAPACITY = 7;

/**
 * The places of the heap, one per array slot: slot i has its children at 2i + 1 and 2i + 2. The places
 * never move; values move between them, so every frame says which value each place holds (`labels`).
 */
export const SLOTS = defineTree(
  "binary-tree",
  branch("s0", "0", branch("s1", "1", branch("s3", "3"), branch("s4", "4")), branch("s2", "2", branch("s5", "5"), branch("s6", "6"))),
);

/** The values pushed in the lesson, in order. The last one is the smallest, so it climbs all the way up. */
export const PUSHES = [5, 9, 7, 3, 8, 6, 1] as const;

/** How many values the pop timeline takes out. */
export const POPS = 2;

export const slotId = (index: number) => `s${index}`;
export const parentOf = (index: number) => Math.floor((index - 1) / 2);

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  append: [lineOf(SOURCE, "this.items.push(value)"), lineOf(SOURCE, "let i = this.items.length - 1")],
  compareUp: [lineOf(SOURCE, "while (i > 0)"), lineOf(SOURCE, "const parent ="), lineOf(SOURCE, "if (this.items[parent] <= this.items[i])")],
  swapUp: [lineOf(SOURCE, "[this.items[parent], this.items[i]]"), lineOf(SOURCE, "i = parent")],
  top: lineOf(SOURCE, "const top = this.items[0]"),
  moveLast: [lineOf(SOURCE, "const last = this.items.pop()"), lineOf(SOURCE, "this.items[0] = last")],
  compareDown: [
    lineOf(SOURCE, "const left = 2 * i + 1"),
    lineOf(SOURCE, "const right = 2 * i + 2"),
    lineOf(SOURCE, "let smallest = i"),
    lineOf(SOURCE, "if (left < this.items.length"),
    lineOf(SOURCE, "if (right < this.items.length"),
  ],
  stopDown: lineOf(SOURCE, "if (smallest === i) break"),
  swapDown: [lineOf(SOURCE, "[this.items[i], this.items[smallest]]"), lineOf(SOURCE, "i = smallest")],
  done: lineOf(SOURCE, "return top"),
} as const;

/**
 * One frame of the heap: every value in its place, the empty places hidden, and the array drawn as the
 * strip (every filled slot, in index order). The badge under a place is its array index.
 */
export function heapFrame(items: readonly number[], marks: Record<number, VizMark> = {}): TreeFrame {
  const filled = items.map((_, index) => slotId(index));
  return treeFrame({
    marks: Object.fromEntries(Object.entries(marks).map(([index, mark]) => [slotId(Number(index)), mark])),
    hidden: SLOTS.nodes.map((node) => node.id).filter((id) => !filled.includes(id)),
    visited: filled,
    badges: Object.fromEntries(filled.map((id, index) => [id, `[${index}]`])),
    labels: Object.fromEntries(items.map((value, index) => [slotId(index), String(value)])),
  });
}

const list = (items: readonly number[]) => (items.length ? `[${items.join(", ")}]` : "empty");

/** Push one value and sift it up, recording each step. Returns nothing: `items` is changed in place. */
function push(rec: Recorder<TreeFrame>, items: number[], value: number): void {
  items.push(value);
  let i = items.length - 1;
  if (i === 0) {
    rec.step(heapFrame(items, { 0: "change" }), `Push ${value}. The heap is empty, so ${value} goes into slot 0, the root.`, [...LINES.append]);
    return;
  }
  rec.step(
    heapFrame(items, { [i]: "change" }),
    `Push ${value}. It goes into the next free slot, ${i}, at the end of the array: the bottom row fills from the left, so the tree stays complete.`,
    [...LINES.append],
  );
  while (i > 0) {
    const parent = parentOf(i);
    if (items[parent]! <= items[i]!) {
      rec.step(
        heapFrame(items, { [i]: "settled", [parent]: "focus" }),
        `Its parent in slot ${parent} holds ${items[parent]}, which is not larger than ${items[i]}. The rule holds again, so ${items[i]} stops here.`,
        [...LINES.compareUp],
      );
      return;
    }
    const above = items[parent]!;
    [items[parent], items[i]] = [items[i]!, items[parent]!];
    rec.step(
      heapFrame(items, { [parent]: "change", [i]: "focus" }),
      `Its parent in slot ${parent} = (${i} − 1) ÷ 2 holds ${above}, which is larger. Swap them: ${items[parent]} moves up, ${above} moves down.`,
      [...LINES.compareUp, ...LINES.swapUp],
    );
    i = parent;
  }
  rec.step(heapFrame(items, { 0: "settled" }), `${items[0]} has reached the root. It is the smallest value in the heap, and the next one out.`, [...LINES.compareUp]);
}

/** Pop the smallest value and sift the last one down, recording each step. */
function pop(rec: Recorder<TreeFrame>, items: number[]): void {
  const top = items[0]!;
  rec.step(heapFrame(items, { 0: "accent" }), `Pop. The smallest value is always at the root, slot 0: ${top}. Take it out.`, [LINES.top]);
  const last = items.pop()!;
  if (items.length === 0) return;
  items[0] = last;
  rec.step(
    heapFrame(items, { 0: "change" }),
    `That leaves a hole at the top. Fill it with the last item, ${last}, so the tree stays complete. ${last} is probably too large for the top, so it sinks.`,
    [...LINES.moveLast],
  );
  let i = 0;
  for (;;) {
    const left = 2 * i + 1;
    const right = 2 * i + 2;
    let smallest = i;
    if (left < items.length && items[left]! < items[smallest]!) smallest = left;
    if (right < items.length && items[right]! < items[smallest]!) smallest = right;
    const kids = [left, right].filter((index) => index < items.length);
    if (smallest === i) {
      const why = kids.length
        ? kids.length === 1
          ? `Its only child holds ${items[kids[0]!]}, which is not smaller than ${items[i]}.`
          : `Its children hold ${kids.map((index) => items[index]).join(" and ")}, neither smaller than ${items[i]}.`
        : `It has no children left.`;
      rec.step(heapFrame(items, { [i]: "settled", ...Object.fromEntries(kids.map((index) => [index, "focus"])) }), `${why} ${items[i]} stops in slot ${i}, and the heap rule holds everywhere.`, [...LINES.compareDown, LINES.stopDown]);
      return;
    }
    const sinking = items[i]!;
    [items[i], items[smallest]] = [items[smallest]!, items[i]!];
    rec.step(
      heapFrame(items, { [i]: "change", [smallest]: "focus" }),
      `Its children, in slots ${kids.join(" and ")}, hold ${kids.map((index) => (index === smallest ? items[i] : items[index])).join(" and ")}. The smaller is ${items[i]}, and it is smaller than ${sinking}, so they swap. Moving the smaller child up makes it a parent that is smaller than both its children.`,
      [...LINES.compareDown, ...LINES.swapDown],
    );
    i = smallest;
  }
}

/** Pushing every value of PUSHES into an empty heap. */
export function recordPush(values: readonly number[] = PUSHES): Timeline<TreeFrame> {
  if (values.length > CAPACITY) throw new Error(`The lesson's heap has room for ${CAPACITY} values.`);
  const rec = createRecorder<TreeFrame>();
  const items: number[] = [];
  rec.step(
    heapFrame(items),
    "An empty min-heap. Its one rule: every parent is smaller than or equal to its children. The tree is stored as a plain array, drawn below it: the number under each place is its index.",
    [lineOf(SOURCE, "private items")],
  );
  for (const value of values) push(rec, items, value);
  rec.step(heapFrame(items), `Done: the array is ${list(items)}. It is not sorted, and it does not need to be: only the root is promised to be the smallest.`, [lineOf(SOURCE, "push(value: number)")]);
  return rec.done();
}

/** The heap the push timeline ends with. */
export function built(values: readonly number[] = PUSHES): number[] {
  const items: number[] = [];
  for (const value of values) {
    items.push(value);
    for (let i = items.length - 1; i > 0 && items[parentOf(i)]! > items[i]!; i = parentOf(i)) {
      [items[parentOf(i)], items[i]] = [items[i]!, items[parentOf(i)]!];
    }
  }
  return items;
}

/** Popping POPS values from the heap the push timeline built. */
export function recordPop(start: readonly number[] = built(), count = POPS): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const items = [...start];
  const out: number[] = [];
  rec.step(heapFrame(items), `The heap from above, ${list(items)}. Popping always takes the root, the smallest value, and then repairs the heap.`, [LINES.top]);
  for (let n = 0; n < count && items.length > 0; n++) {
    out.push(items[0]!);
    pop(rec, items);
  }
  rec.step(
    heapFrame(items),
    `Popped ${out.join(", then ")}: smallest first, as promised. Each pop moved one value down one path, at most one swap per row, never touching the rest of the tree.`,
    [LINES.done],
  );
  return rec.done();
}
