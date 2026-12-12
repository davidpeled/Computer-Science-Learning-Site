import { BLANK, defineAutomaton, type TuringMachine } from "@cs/automata-shared";

/** The order the rules of one arrow are listed in. */
export const SYMBOL_ORDER = ["0", "1", BLANK];

const right = (symbol: string, to: string) => ({ write: symbol, move: "R" as const, to });

/**
 * A recognizer for "contains a 1": it walks right until it reads a 1. On a string with no 1 it walks off the input
 * and keeps going over the blanks, forever. It never rejects anything.
 */
export const SEARCHER: TuringMachine = {
  states: ["q0", "acc", "rej"],
  alphabet: ["0", "1"],
  start: "q0",
  accept: "acc",
  reject: "rej",
  delta: { q0: { "0": right("0", "q0"), "1": right("1", "acc"), [BLANK]: right(BLANK, "q0") } },
};

export const SEARCHER_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 22, y: 60, start: true },
    { id: "acc", label: "acc", x: 74, y: 60, accept: true },
  ],
  [
    { from: "q0", to: "q0", label: "0,␣→R", loop: "above" },
    { from: "q0", to: "acc", label: "1→R" },
  ],
);

/** The same search, with the blank rule taken out: reaching the end of the input means there is no 1, so it rejects. */
export const DECIDER: TuringMachine = {
  ...SEARCHER,
  delta: { q0: { "0": right("0", "q0"), "1": right("1", "acc") } },
};

export const DECIDER_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 22, y: 60, start: true },
    { id: "acc", label: "acc", x: 74, y: 34, accept: true },
    { id: "rej", label: "rej", x: 74, y: 82 },
  ],
  [
    { from: "q0", to: "q0", label: "0→R", loop: "above" },
    { from: "q0", to: "acc", label: "1→R" },
  ],
);

/**
 * A recognizer for the complement, "has no 1": it accepts when it reaches the blank after the input, and on a 1 it
 * goes into a state that walks right forever. Used by the dovetailing decider, not drawn.
 */
export const NO_ONE: TuringMachine = {
  states: ["p0", "p1", "pacc", "prej"],
  alphabet: ["0", "1"],
  start: "p0",
  accept: "pacc",
  reject: "prej",
  delta: {
    p0: { "0": right("0", "p0"), "1": right("1", "p1"), [BLANK]: right(BLANK, "pacc") },
    p1: { "0": right("0", "p1"), "1": right("1", "p1"), [BLANK]: right(BLANK, "p1") },
  },
};
