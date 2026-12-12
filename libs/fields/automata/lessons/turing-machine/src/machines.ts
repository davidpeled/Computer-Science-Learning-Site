import { BLANK, defineAutomaton, type AutomatonShape, type TuringMachine } from "@cs/automata-shared";

/** The order the rules of one arrow are listed in, and the columns of the transition table. */
export const SYMBOL_ORDER = ["0", "1", "x", "y", BLANK];

/**
 * 0ⁿ1ⁿ (n ≥ 0), the language no DFA can recognize. Cross off the first 0 left (x), run right to the first 1 and
 * cross it off (y), run back to the x, and repeat. When no 0 is left, check that only y's remain.
 */
export const ZERO_ONE: TuringMachine = {
  states: ["q0", "q1", "q2", "q3", "acc", "rej"],
  alphabet: ["0", "1"],
  start: "q0",
  accept: "acc",
  reject: "rej",
  delta: {
    q0: { "0": { write: "x", move: "R", to: "q1" }, y: { write: "y", move: "R", to: "q3" }, [BLANK]: { write: BLANK, move: "R", to: "q3" } },
    q1: { "0": { write: "0", move: "R", to: "q1" }, "1": { write: "y", move: "L", to: "q2" }, y: { write: "y", move: "R", to: "q1" } },
    q2: { "0": { write: "0", move: "L", to: "q2" }, x: { write: "x", move: "R", to: "q0" }, y: { write: "y", move: "L", to: "q2" } },
    q3: { y: { write: "y", move: "R", to: "q3" }, [BLANK]: { write: BLANK, move: "R", to: "acc" } },
  },
};

/** What each working state of ZERO_ONE is doing, for the captions. */
export const ZERO_ONE_PURPOSE: Record<string, string> = {
  q0: "cross off the leftmost 0 still there",
  q1: "run right to the first 1",
  q2: "run back left to the last x",
  q3: "check that only y's are left",
};

export const ZERO_ONE_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 14, y: 72, start: true },
    { id: "q1", label: "q1", x: 50, y: 28 },
    { id: "q2", label: "q2", x: 14, y: 28 },
    { id: "q3", label: "q3", x: 50, y: 72 },
    { id: "acc", label: "acc", x: 84, y: 72, accept: true },
    { id: "rej", label: "rej", x: 84, y: 28 },
  ],
  [
    { from: "q0", to: "q1", label: "0→x,R" },
    { from: "q0", to: "q3", label: "y,␣→R" },
    { from: "q1", to: "q1", label: "0,y→R", loop: "above" },
    { from: "q1", to: "q2", label: "1→y,L" },
    { from: "q2", to: "q2", label: "0,y→L", loop: "above" },
    { from: "q2", to: "q0", label: "x→R" },
    { from: "q3", to: "q3", label: "y→R", loop: "below" },
    { from: "q3", to: "acc", label: "␣→R" },
  ],
);

/** Adds 1 to a binary number: run right to the end, then carry back left. It computes a function instead of saying yes or no. */
export const INCREMENT: TuringMachine = {
  states: ["q0", "q1", "acc", "rej"],
  alphabet: ["0", "1"],
  start: "q0",
  accept: "acc",
  reject: "rej",
  delta: {
    q0: { "0": { write: "0", move: "R", to: "q0" }, "1": { write: "1", move: "R", to: "q0" }, [BLANK]: { write: BLANK, move: "L", to: "q1" } },
    q1: { "0": { write: "1", move: "L", to: "acc" }, "1": { write: "0", move: "L", to: "q1" }, [BLANK]: { write: "1", move: "L", to: "acc" } },
  },
};

export const INCREMENT_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 16, y: 58, start: true },
    { id: "q1", label: "q1", x: 52, y: 58 },
    { id: "acc", label: "acc", x: 86, y: 58, accept: true },
  ],
  [
    { from: "q0", to: "q0", label: "0,1→R", loop: "above" },
    { from: "q0", to: "q1", label: "␣→L" },
    { from: "q1", to: "q1", label: "1→0,L", loop: "above" },
    { from: "q1", to: "acc", label: "0,␣→1,L" },
  ],
);

/**
 * Accepts the strings that contain a 1, but by searching right forever: on a string with no 1 it walks off the
 * input into the blanks and never stops. A recognizer that is not a decider.
 */
export const FIND_ONE: TuringMachine = {
  states: ["q0", "acc", "rej"],
  alphabet: ["0", "1"],
  start: "q0",
  accept: "acc",
  reject: "rej",
  delta: {
    q0: { "0": { write: "0", move: "R", to: "q0" }, "1": { write: "1", move: "R", to: "acc" }, [BLANK]: { write: BLANK, move: "R", to: "q0" } },
  },
};

export const FIND_ONE_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 24, y: 58, start: true },
    { id: "acc", label: "acc", x: 72, y: 58, accept: true },
  ],
  [
    { from: "q0", to: "q0", label: "0,␣→R", loop: "above" },
    { from: "q0", to: "acc", label: "1→R" },
  ],
);

export interface SimulatorMachine {
  id: "zero-one" | "increment" | "find-one";
  /** The name on the picker. */
  name: string;
  /** What it does, in a sentence. */
  about: string;
  tm: TuringMachine;
  shape: AutomatonShape;
  /** The input the simulator starts with when this machine is picked. */
  example: string;
}

export const SIMULATOR_MACHINES: SimulatorMachine[] = [
  {
    id: "increment",
    name: "Binary + 1",
    about: "Adds 1 to a binary number and leaves the answer on the tape.",
    tm: INCREMENT,
    shape: INCREMENT_SHAPE,
    example: "1011",
  },
  {
    id: "zero-one",
    name: "0ⁿ1ⁿ",
    about: "Accepts some 0's followed by the same number of 1's, and rejects everything else.",
    tm: ZERO_ONE,
    shape: ZERO_ONE_SHAPE,
    example: "0011",
  },
  {
    id: "find-one",
    name: "Find a 1",
    about: "Accepts as soon as it sees a 1. With no 1 on the tape it keeps walking right, forever.",
    tm: FIND_ONE,
    shape: FIND_ONE_SHAPE,
    example: "001",
  },
];
