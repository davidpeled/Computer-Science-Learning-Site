import { createRecorder, type Timeline } from "@cs/visualization";
import { arrayFrame, clearMarks, lineOf, markAt, type ArrayFrame } from "@cs/algorithms-shared";
import { SOURCE } from "./source";

export interface Item {
  name: string;
  weight: number;
  value: number;
}

/** The lesson's items, in the order the code looks at them. Chosen so the greedy pick is not the best. */
export const ITEMS: readonly Item[] = [
  { name: "A", weight: 1, value: 1 },
  { name: "B", weight: 3, value: 4 },
  { name: "C", weight: 4, value: 5 },
  { name: "D", weight: 5, value: 7 },
];

export const CAPACITY = 7;

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  table: lineOf(SOURCE, "const best = new Array"),
  item: lineOf(SOURCE, "for (const item of items)"),
  loop: lineOf(SOURCE, "for (let w = capacity"),
  take: lineOf(SOURCE, "const take ="),
  better: lineOf(SOURCE, "if (take > best[w])"),
  answer: lineOf(SOURCE, "return best[capacity]"),
} as const;

const describeItem = (item: Item) => `${item.name} (weight ${item.weight}, value ${item.value})`;
const names = (set: readonly string[]) => (set.length ? set.join(" + ") : "nothing");

/**
 * The 0/1 knapsack with a one-row table, recorded as a timeline. Bar w is best[w]: the most value that
 * fits in a bag of size w using the items seen so far. Each item updates the row from the right, so the
 * value it reads at w − weight is still from before this item, and no item is packed twice.
 *
 * Colors: accent = the smaller bag the answer builds on, change = a bag whose best just improved,
 * focus = a bag checked with no improvement, settled = the finished row. Pointers: w and w − weight.
 */
export function record(items: readonly Item[] = ITEMS, capacity = CAPACITY): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(new Array(capacity + 1).fill(0));
  const packed: string[][] = Array.from({ length: capacity + 1 }, () => []);
  const best = () => frame.items.map((item) => item.value);

  rec.step(
    frame,
    `Bar w is the best value that fits in a bag of size w, from 0 to ${capacity}. With no items considered yet, every bag is worth 0. The answer will be the last bar.`,
    [LINES.table],
  );

  items.forEach((item, n) => {
    clearMarks(frame, []);
    frame.pointers = [];
    frame.range = [item.weight, capacity];
    rec.step(
      frame,
      n === 0
        ? `Consider ${describeItem(item)}. For each bag big enough to hold it, choose: leave it out (keep the bar) or put it in (its value plus the best for the space left).`
        : `Consider ${describeItem(item)}. Bags smaller than ${item.weight} cannot hold it and keep their answers. Go through the rest from the largest down.`,
      [LINES.item, LINES.loop],
    );

    for (let w = capacity; w >= item.weight; w--) {
      const rest = w - item.weight;
      const before = best();
      const take = before[rest]! + item.value;
      const improved = take > before[w]!;
      clearMarks(frame, []);
      if (improved) {
        frame.items[w]!.value = take;
        packed[w] = [...packed[rest]!, item.name];
      }
      markAt(frame, [rest], "accent");
      markAt(frame, [w], improved ? "change" : "focus");
      frame.pointers = rest === w ? [{ label: "w", index: w }] : [
        { label: "w", index: w },
        { label: `w-${item.weight}`, index: rest },
      ];
      const reuse = rest === 0 ? "an empty bag of size 0" : `the best for size ${rest}, ${before[rest]}`;
      rec.step(
        frame,
        improved
          ? `Bag ${w}: putting ${item.name} in leaves room ${rest}, and we already know ${reuse}. ${before[rest]} + ${item.value} = ${take} beats ${before[w]}, so bag ${w} is now worth ${take} (${names(packed[w]!)}).`
          : `Bag ${w}: with ${item.name}, ${before[rest]} + ${item.value} = ${take}, which does not beat ${before[w]} (${names(packed[w]!)}). Keep ${before[w]}.`,
        [LINES.take, LINES.better],
      );
      if (n === 0 && w > item.weight + 1) {
        // The first item fills every bag the same way: show two, then the rest at once.
        for (let v = w - 1; v >= item.weight; v--) {
          frame.items[v]!.value = item.value;
          packed[v] = [item.name];
        }
        clearMarks(frame, []);
        markAt(frame, range(item.weight, w - 1), "change");
        frame.pointers = [];
        rec.step(frame, `The same happens for every smaller bag down to ${item.weight}: each one can hold ${item.name} and nothing else yet, so each is worth ${item.value}.`, [LINES.loop, LINES.better]);
        break;
      }
    }
  });

  clearMarks(frame, []);
  frame.range = undefined;
  frame.pointers = [{ label: "w", index: capacity }];
  markAt(frame, range(0, capacity - 1), "settled");
  markAt(frame, [capacity], "accent");
  rec.step(
    frame,
    `Every item has been considered. The best that fits in a bag of size ${capacity} is ${best()[capacity]}: ${names(packed[capacity]!)}. Each bar was worked out once, from smaller bars already known, and nothing was ever tried twice.`,
    [LINES.answer],
  );
  return rec.done();
}

function range(from: number, to: number): number[] {
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

/** The greedy approach: pack by value per unit of weight, best first, while it fits. */
export function greedyPick(items: readonly Item[] = ITEMS, capacity = CAPACITY): { picked: Item[]; value: number } {
  const order = [...items].sort((a, b) => b.value / b.weight - a.value / a.weight);
  const picked: Item[] = [];
  let room = capacity;
  for (const item of order) {
    if (item.weight <= room) {
      picked.push(item);
      room -= item.weight;
    }
  }
  return { picked, value: picked.reduce((sum, item) => sum + item.value, 0) };
}

/** Every subset, to prove the table's answer (fine for a handful of items: 2^n subsets). */
export function bruteForce(items: readonly Item[] = ITEMS, capacity = CAPACITY): { picked: Item[]; value: number; subsets: number } {
  let best = { picked: [] as Item[], value: 0 };
  const subsets = 2 ** items.length;
  for (let mask = 0; mask < subsets; mask++) {
    const picked = items.filter((_, i) => mask & (1 << i));
    const weight = picked.reduce((sum, item) => sum + item.weight, 0);
    const value = picked.reduce((sum, item) => sum + item.value, 0);
    if (weight <= capacity && value > best.value) best = { picked, value };
  }
  return { ...best, subsets };
}
