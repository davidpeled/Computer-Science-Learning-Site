import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  EPSILON,
  automatonFrame,
  defineAutomaton,
  epsilonClosure,
  inputTape,
  lineOf,
  moveOn,
  symbols,
  transitionKey,
  type AutomatonFrame,
  type Nfa,
} from "@cs/automata-shared";
import { SOURCE } from "./source";

/** Strings over {a, b} that end in "ab". On an a, q0 may stay or guess "this a starts the last ab". */
export const ENDS_AB: Nfa = {
  states: ["q0", "q1", "q2"],
  alphabet: ["a", "b"],
  start: "q0",
  accept: ["q2"],
  delta: {
    q0: { a: ["q0", "q1"], b: ["q0"] },
    q1: { b: ["q2"] },
    q2: {},
  },
};

export const ENDS_AB_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 22, y: 58, start: true },
    { id: "q1", label: "q1", x: 52, y: 58 },
    { id: "q2", label: "q2", x: 82, y: 58, accept: true },
  ],
  [
    { from: "q0", to: "q0", label: "a, b" },
    { from: "q0", to: "q1", label: "a" },
    { from: "q1", to: "q2", label: "b" },
  ],
);

/** a*b ∪ ab*: s guesses which half to try, for free, before reading anything. */
export const EITHER: Nfa = {
  states: ["s", "p0", "p1", "t0", "t1"],
  alphabet: ["a", "b"],
  start: "s",
  accept: ["p1", "t1"],
  delta: {
    s: { [EPSILON]: ["p0", "t0"] },
    p0: { a: ["p0"], b: ["p1"] },
    p1: {},
    t0: { a: ["t1"] },
    t1: { b: ["t1"] },
  },
};

export const EITHER_SHAPE = defineAutomaton(
  [
    { id: "s", label: "s", x: 16, y: 50, start: true },
    { id: "p0", label: "p0", x: 44, y: 28 },
    { id: "p1", label: "p1", x: 78, y: 28, accept: true },
    { id: "t0", label: "t0", x: 44, y: 74 },
    { id: "t1", label: "t1", x: 78, y: 74, accept: true },
  ],
  [
    { from: "s", to: "p0", label: EPSILON },
    { from: "s", to: "t0", label: EPSILON },
    { from: "p0", to: "p0", label: "a" },
    { from: "p0", to: "p1", label: "b" },
    { from: "t0", to: "t1", label: "a" },
    { from: "t1", to: "t1", label: "b", loop: "below" },
  ],
);

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  start: at("let current = closure(nfa, [nfa.start]);"),
  move: [at("for (const state of current)"), at("next.push(")],
  close: at("current = closure(nfa, next);"),
  closure: [at("function closure"), at('nfa.delta[state]?.["ε"]')],
  end: at("return current.some("),
} as const;

const set = (states: string[]) => `{${states.join(", ")}}`;

function arrowsTaken(nfa: Nfa, from: string[], symbol: string): string[] {
  return from.flatMap((state) => (nfa.delta[state]?.[symbol] ?? []).map((to) => transitionKey(state, to)));
}

function epsilonArrows(nfa: Nfa, states: string[]): string[] {
  return states.flatMap((state) => (nfa.delta[state]?.[EPSILON] ?? []).filter((to) => states.includes(to)).map((to) => transitionKey(state, to)));
}

const marksFor = (states: string[], mark: VizMark) => Object.fromEntries(states.map((s) => [s, mark]));

/**
 * The NFA reading `input`, following every guess at once: a step per symbol marks every state it could be in.
 * A state with no arrow for the symbol is a guess that dies; it gets a "stuck" badge.
 *
 * Marks: focus = the states it could be in now, and the arrows just taken; change = what the ε-moves added;
 * settled = an accepting state reached at the end.
 */
export function recordRun(nfa: Nfa, input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const hasEpsilon = nfa.states.some((s) => nfa.delta[s]?.[EPSILON]?.length);

  let current = epsilonClosure(nfa, [nfa.start]);
  if (hasEpsilon) {
    rec.step(
      automatonFrame({ marks: { [nfa.start]: "focus" }, tape: inputTape(cells, 0) }),
      `Start in ${nfa.start}, before reading anything. The input is ${input}.`,
      LINES.start,
    );
    const added = current.filter((s) => s !== nfa.start);
    rec.step(
      automatonFrame({
        marks: { ...marksFor([nfa.start], "focus"), ...marksFor(added, "change") },
        edgeMarks: Object.fromEntries(epsilonArrows(nfa, current).map((key) => [key, "change"])),
        tape: inputTape(cells, 0),
      }),
      `An ε-arrow can be taken without reading anything, so the machine is also in ${added.join(" and ")}, for free. Following them all is the ε-closure: ${set(current)}.`,
      LINES.closure,
    );
  } else {
    rec.step(
      automatonFrame({ marks: marksFor(current, "focus"), tape: inputTape(cells, 0) }),
      `Start in ${set(current)}: just the start state, before reading anything. The input is ${input}.`,
      LINES.start,
    );
  }

  cells.forEach((symbol, i) => {
    const moved = moveOn(nfa, current, symbol);
    const next = epsilonClosure(nfa, moved);
    // A state whose only arrows are ε-arrows has already handed over to the states they reach: it is not a guess that dies.
    const stuck = current.filter((s) => !nfa.delta[s]?.[symbol]?.length && !nfa.delta[s]?.[EPSILON]?.length);
    const forks = current.filter((s) => (nfa.delta[s]?.[symbol]?.length ?? 0) > 1);
    const byEpsilon = next.filter((s) => !moved.includes(s));
    const parts = [`Read ${symbol}. From ${set(current)}, every arrow labeled ${symbol} is taken at once.`];
    if (forks.length) parts.push(`${forks.join(" and ")} ${forks.length === 1 ? "has" : "have"} two such arrows, so the machine forks: it stays, and also guesses this ${symbol} starts the ending.`);
    if (stuck.length) parts.push(`${stuck.join(" and ")} ${stuck.length === 1 ? "has" : "have"} no arrow for ${symbol}: that guess dies.`);
    if (byEpsilon.length) parts.push(`ε-moves add ${byEpsilon.join(", ")}.`);
    parts.push(`Now in ${set(next)}.`);
    rec.step(
      automatonFrame({
        marks: { ...marksFor(moved, "focus"), ...marksFor(byEpsilon, "change") },
        edgeMarks: {
          ...Object.fromEntries(arrowsTaken(nfa, current, symbol).map((key) => [key, "focus"])),
          ...Object.fromEntries(epsilonArrows(nfa, next).filter((key) => byEpsilon.includes(key.split(">")[1]!)).map((key) => [key, "change"])),
        },
        badges: Object.fromEntries(stuck.filter((s) => !next.includes(s)).map((s) => [s, "stuck"])),
        tape: inputTape(cells, i + 1),
      }),
      parts.join(" "),
      byEpsilon.length ? [...LINES.move, LINES.close] : LINES.move,
    );
    current = next;
  });

  const accepting = current.filter((s) => nfa.accept.includes(s));
  const accepted = accepting.length > 0;
  rec.step(
    automatonFrame({
      marks: { ...marksFor(current, "focus"), ...marksFor(accepting, "settled") },
      tape: inputTape(cells, cells.length),
      result: { accepted },
    }),
    accepted
      ? `The input is used up. The set ${set(current)} contains ${accepting.join(" and ")}, ${accepting.length === 1 ? "an accepting state" : "both accepting"}: at least one guess worked, so ${input} is accepted.`
      : `The input is used up and no state in ${set(current)} is accepting: every guess failed, so ${input} is rejected.`,
    LINES.end,
  );
  return rec.done();
}
