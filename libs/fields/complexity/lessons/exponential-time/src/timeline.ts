import { createRecorder, type Timeline } from "@cs/visualization";
import { CLASS_CURVES, cells, defineChart, growthFrame, lineOf, type GrowthCell, type GrowthFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  check: lineOf(SOURCE, "i === cards.length"),
  use: lineOf(SOURCE, "total - cards[i]"),
  skip: lineOf(SOURCE, "canPay(cards, total, i + 1)"),
} as const;

/** Gift card values for the first run, named a, b and c. */
export const CARDS = [5, 10, 20] as const;
/** A total no combination reaches, so the search has to try everything (its worst case). */
export const TOTAL = 12;
/** The sizes of the bigger runs. */
export const SIZES = [4, 5, 6] as const;

const NAMES = "abcdefgh";

/**
 * The combinations canPay checks, in the order it checks them, as the names of the cards used ("" for none).
 * Runs the same recursion as the code above.
 */
export function combinations(cards: readonly number[], total: number): { used: string; sum: number }[] {
  const out: { used: string; sum: number }[] = [];
  const go = (i: number, left: number, used: string): boolean => {
    if (i === cards.length) {
      out.push({ used, sum: total - left });
      return left === 0;
    }
    return go(i + 1, left - cards[i]!, used + NAMES[i]) || go(i + 1, left, used);
  };
  go(0, total, "");
  return out;
}

export const CHART = defineChart({
  xLabel: "n (cards)",
  yLabel: "combinations checked",
  xMax: 10,
  yMax: 80,
  curves: [CLASS_CURVES.exponential, CLASS_CURVES.quadratic, CLASS_CURVES.linear],
});

/** Cards worth 10, 20, 40, ...: every sum is a multiple of 10, so a total of 1 is never reached. */
function cardsFor(n: number): number[] {
  return Array.from({ length: n }, (_, i) => 10 * 2 ** i);
}

export function record(): Timeline<GrowthFrame> {
  const rec = createRecorder<GrowthFrame>();
  const frame = growthFrame({ hidden: ["exponential", "quadratic", "linear"] });
  const tried = combinations(CARDS, TOTAL);
  const n = CARDS.length;
  const label = (used: string) => used || "–";
  const grid = (upTo: number, current?: number): GrowthCell[] =>
    tried.map((c, index) =>
      index === current ? { label: label(c.used), mark: "focus" } : index < upTo ? { label: label(c.used), mark: "settled" } : {},
    );

  frame.grid = { title: `n = ${n}: 0 combinations`, cols: 4, cells: grid(0) };
  rec.step(
    frame,
    `Three gift cards: a is worth ${CARDS[0]}, b ${CARDS[1]}, c ${CARDS[2]}. Can some of them pay exactly ${TOTAL}? For each card there are two choices, use it or skip it.`,
    [LINES.use, LINES.skip],
  );

  tried.forEach((c, index) => {
    frame.grid = { title: `n = ${n}: ${index + 1} combination${index ? "s" : ""}`, cols: 4, cells: grid(index, index) };
    rec.step(
      frame,
      index === 0
        ? `First it uses every card: a, b and c add up to ${c.sum}. Not ${TOTAL}, so back up and change the last choice.`
        : c.used
          ? `Cards ${c.used.split("").join(" + ")}: ${c.sum}. Not ${TOTAL}.`
          : `No cards at all: 0. Not ${TOTAL} either.`,
      LINES.check,
    );
  });

  frame.grid = { title: `n = ${n}: ${tried.length} combinations`, cols: 4, cells: grid(tried.length) };
  frame.points.push({ id: `n${n}`, n, cost: tried.length });
  frame.marks = { [`n${n}`]: "focus" };
  rec.step(frame, `No combination works. It checked ${tried.length} = 2 × 2 × 2 of them, one per way to choose. That run is the first dot.`, LINES.check);

  for (const size of SIZES) {
    const count = combinations(cardsFor(size), 1).length;
    frame.grid = { title: `n = ${size}: ${count} combinations`, cols: 8, cells: cells(count, "settled") };
    frame.points.push({ id: `n${size}`, n: size, cost: count });
    frame.marks = { [`n${size}`]: "focus" };
    rec.step(frame, `${size} cards: ${count} combinations. One more card doubled the work, because every old combination now comes with and without it.`, LINES.check);
  }

  frame.marks = { exponential: "accent" };
  frame.hidden = ["quadratic", "linear"];
  rec.step(frame, `The dots follow 2ⁿ: each card doubles the count. That is exponential time, O(2ⁿ).`, [LINES.use, LINES.skip]);

  frame.marks = { exponential: "accent", quadratic: "dim", linear: "dim" };
  frame.hidden = [];
  rec.step(
    frame,
    `n² looked steep in its own lesson; 2ⁿ overtakes it at n = 5 and never looks back. With 30 cards it is about a billion checks; with 100, more checks than nanoseconds have passed since the Big Bang.`,
    [LINES.use, LINES.skip],
  );
  return rec.done();
}
