import { defineAutomaton, type AutomatonState, type AutomatonTransition, type Dfa } from "@cs/automata-shared";
import type { Machine } from "./product";

/** An even number of a's. E = even so far, O = odd. */
export const EVEN: Dfa = {
  states: ["E", "O"],
  alphabet: ["a", "b"],
  start: "E",
  accept: ["E"],
  delta: { E: { a: "O", b: "E" }, O: { a: "E", b: "O" } },
};

/** Ends in b. N = the last symbol is not b, Y = it is. */
export const ENDS: Dfa = {
  states: ["N", "Y"],
  alphabet: ["a", "b"],
  start: "N",
  accept: ["Y"],
  delta: { N: { a: "N", b: "Y" }, Y: { a: "N", b: "Y" } },
};

/** The two machines on the left, one above the other, and the machine that runs both on the right. */
export const SHAPE = defineAutomaton(
  [
    { id: "E", label: "E", x: 12, y: 28, start: true, accept: true },
    { id: "O", label: "O", x: 34, y: 28 },
    { id: "N", label: "N", x: 12, y: 78, start: true },
    { id: "Y", label: "Y", x: 34, y: 78, accept: true },
    { id: "EN", label: "EN", x: 55, y: 50, start: true },
    { id: "EY", label: "EY", x: 73, y: 22, accept: true },
    { id: "ON", label: "ON", x: 91, y: 50 },
    { id: "OY", label: "OY", x: 73, y: 78 },
  ],
  [
    { from: "E", to: "O", label: "a" },
    { from: "O", to: "E", label: "a" },
    { from: "E", to: "E", label: "b" },
    { from: "O", to: "O", label: "b" },
    { from: "N", to: "N", label: "a" },
    { from: "N", to: "Y", label: "b" },
    { from: "Y", to: "N", label: "a" },
    { from: "Y", to: "Y", label: "b" },
    { from: "EN", to: "ON", label: "a" },
    { from: "ON", to: "EN", label: "a" },
    { from: "EN", to: "EY", label: "b" },
    { from: "EY", to: "ON", label: "a" },
    { from: "EY", to: "EY", label: "b", loop: "right" },
    { from: "ON", to: "OY", label: "b" },
    { from: "OY", to: "EN", label: "a" },
    { from: "OY", to: "OY", label: "b", loop: "right" },
  ],
);

/**
 * A worker that locks a file (l), and unlocks it when done (u). After a timeout it retries, and the retry locks
 * again: that is the bug. 0 = idle, 1 = working, 2 = retrying.
 */
export const WORKER: Machine = {
  states: ["0", "1", "2"],
  alphabet: ["l", "u"],
  start: "0",
  accept: [],
  delta: { "0": { l: "1" }, "1": { u: "0", l: "2" }, "2": { u: "0" } },
};

/** The worker with the retry fixed: it goes on with the lock it already has. */
export const FIXED_WORKER: Machine = { ...WORKER, states: ["0", "1"], delta: { "0": { l: "1" }, "1": { u: "0" } } };

/** Watches for a second lock without an unlock in between. F = free, H = held, X = the rule is broken. */
export const MONITOR: Machine = {
  states: ["F", "H", "X"],
  alphabet: ["l", "u"],
  start: "F",
  accept: ["X"],
  delta: { F: { l: "H", u: "F" }, H: { l: "X", u: "F" }, X: { l: "X", u: "X" } },
};

/** The worker's states are numbers in the picture, and need their own ids next to the pairs. */
export const workerId = (state: string) => `w${state}`;
export const pairId = (pair: string) => `p${pair}`;

const CHECK_STATES: AutomatonState[] = [
  { id: "w0", label: "0", x: 12, y: 38, start: true },
  { id: "w1", label: "1", x: 27, y: 38 },
  { id: "w2", label: "2", x: 42, y: 38 },
  { id: "F", label: "F", x: 12, y: 82, start: true },
  { id: "H", label: "H", x: 27, y: 82 },
  { id: "X", label: "X", x: 42, y: 82, accept: true },
  { id: "p0F", label: "0F", x: 62, y: 50, start: true },
  { id: "p1H", label: "1H", x: 77, y: 50 },
  { id: "p2X", label: "2X", x: 92, y: 50, accept: true },
];
const CHECK_ARROWS: AutomatonTransition[] = [
  { from: "w0", to: "w1", label: "l" },
  { from: "w1", to: "w0", label: "u" },
  { from: "w1", to: "w2", label: "l" },
  { from: "w2", to: "w0", label: "u", bend: -20 },
  { from: "F", to: "F", label: "u" },
  { from: "F", to: "H", label: "l" },
  { from: "H", to: "F", label: "u" },
  { from: "H", to: "X", label: "l" },
  { from: "X", to: "X", label: "l, u" },
  { from: "p0F", to: "p1H", label: "l" },
  { from: "p1H", to: "p0F", label: "u" },
  { from: "p1H", to: "p2X", label: "l" },
];

/** The worker above, the monitor below, and the pairs the search reaches on the right. */
export const CHECK_SHAPE = defineAutomaton(CHECK_STATES, CHECK_ARROWS);
