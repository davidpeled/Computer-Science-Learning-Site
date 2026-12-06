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
  type TapeFrame,
} from "@cs/automata-shared";
import { SOURCE } from "./source";
import { buildExample, type BuildEvent } from "./thompson";

export const REGEX = "(a|b)*b";
export const NFA = buildExample();

/**
 * Where each state sits. n0–n3 are the a and b pieces, n4–n5 the union around them, n6–n7 the star around that,
 * n8–n9 the final b. The star's loop back (n5 → n4) runs over the top, and its skip (n6 → n7) under the bottom.
 */
export const SHAPE = defineAutomaton(
  [
    { id: "n6", label: "n6", x: 9, y: 46, start: true, badge: "above" },
    { id: "n4", label: "n4", x: 22, y: 46 },
    { id: "n0", label: "n0", x: 36, y: 27, badge: "above" },
    { id: "n1", label: "n1", x: 52, y: 27, badge: "above" },
    { id: "n2", label: "n2", x: 36, y: 65 },
    { id: "n3", label: "n3", x: 52, y: 65 },
    { id: "n5", label: "n5", x: 65, y: 46 },
    { id: "n7", label: "n7", x: 78, y: 46, badge: "above" },
    { id: "n8", label: "n8", x: 92, y: 46, badge: "above" },
    { id: "n9", label: "n9", x: 92, y: 82, accept: true, badge: "left" },
  ],
  [
    { from: "n0", to: "n1", label: "a" },
    { from: "n2", to: "n3", label: "b" },
    { from: "n4", to: "n0", label: EPSILON },
    { from: "n4", to: "n2", label: EPSILON },
    { from: "n1", to: "n5", label: EPSILON },
    { from: "n3", to: "n5", label: EPSILON },
    { from: "n6", to: "n4", label: EPSILON },
    { from: "n6", to: "n7", label: EPSILON, bend: -40 },
    { from: "n5", to: "n4", label: EPSILON, bend: -37 },
    { from: "n5", to: "n7", label: EPSILON },
    { from: "n8", to: "n9", label: "b" },
    { from: "n7", to: "n8", label: EPSILON },
  ],
);

/** The regex on the tape: which cells each piece covers. */
const CELLS = symbols(REGEX);
const COVERS: Record<string, [number, number]> = { "symbol a": [1, 1], "symbol b@1": [3, 3], union: [0, 4], star: [0, 5], "symbol b@2": [6, 6], concat: [0, 6] };

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  symbol: [at("function symbol"), at("edges.push([start, c, end]);")],
  union: [at("function union"), at('edges.push([start, "ε", x.start], [start, "ε", y.start]);'), at('edges.push([x.end, "ε", end], [y.end, "ε", end]);')],
  star: [at("function star"), at('edges.push([start, "ε", x.start], [start, "ε", end]);'), at('edges.push([x.end, "ε", x.start], [x.end, "ε", end]);')],
  concat: [at("function concat"), at('edges.push([x.end, "ε", y.start]);')],
  whole: at("const nfa = concat(star(union("),
} as const;

const ALL_IDS = [...SHAPE.states.map((s) => s.id), ...SHAPE.transitions.map((t) => transitionKey(t.from, t.to))];
const name = (n: number) => `n${n}`;

function regexTape(from?: number, to?: number): TapeFrame {
  const marks: Partial<Record<number, VizMark>> = {};
  if (from !== undefined && to !== undefined) for (let i = from; i <= to; i++) marks[i] = "focus";
  return { label: "Regex", cells: CELLS, marks };
}

const CAPTIONS: Record<BuildEvent["kind"], (e: BuildEvent) => string> = {
  symbol: (e) =>
    `The smallest piece: the symbol ${e.label}. Two new states and one arrow labeled ${e.label}: start in ${name(e.fragment.start)}, read ${e.label}, end in ${name(e.fragment.end)}. Every piece has exactly one start and one end.`,
  union: (e) =>
    `a|b means "a or b". A new start, ${name(e.fragment.start)}, jumps by ε into either piece, and both pieces' ends jump by ε to a new end, ${name(e.fragment.end)}. The NFA guesses which side to take.`,
  star: (e) =>
    `(a|b)* means "zero or more times". A new start, ${name(e.fragment.start)}, can skip straight to the new end, ${name(e.fragment.end)} (zero times), or enter the piece; when the piece ends, it can loop back to its start for another round, or leave.`,
  concat: () =>
    "Concatenation needs no new states: one ε-arrow from the end of (a|b)* to the start of b, so b can begin once the repeated part is done. The whole regex is now one piece.",
};

/**
 * Thompson's construction on (a|b)*b, one piece a step. Every step comes from an event of the builder, so the
 * picture shows exactly the states and arrows the code adds.
 *
 * Marks: change = what this step adds; focus = the regex cells this piece covers.
 */
export function recordBuild(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const shown = new Set<string>();
  const hidden = () => ALL_IDS.filter((id) => !shown.has(id));
  let symbolsSeen = 0;

  rec.step(
    automatonFrame({ hidden: hidden(), tape: regexTape() }),
    `Read ${REGEX} as a tree of operators: concatenate (a|b)* with b; (a|b)* repeats a|b; a|b chooses a or b. Build an NFA for each leaf first, then glue pieces together, from the inside out.`,
    LINES.whole,
  );

  buildExample((event) => {
    const added = [...event.states.map(name), ...event.edges.map(([f, , t]) => transitionKey(name(f), name(t)))];
    added.forEach((id) => shown.add(id));
    const key = event.kind === "symbol" ? (event.label === "a" ? "symbol a" : `symbol b@${++symbolsSeen}`) : event.kind;
    const [from, to] = COVERS[key]!;
    const change = Object.fromEntries(added.map((id) => [id, "change" as VizMark]));
    const marks = Object.fromEntries(Object.entries(change).filter(([id]) => !id.includes(">")));
    const edgeMarks = Object.fromEntries(Object.entries(change).filter(([id]) => id.includes(">")));
    rec.step(
      automatonFrame({
        marks,
        edgeMarks,
        hidden: hidden(),
        badges: { [name(event.fragment.start)]: "start", [name(event.fragment.end)]: "end" },
        tape: regexTape(from, to),
      }),
      CAPTIONS[event.kind](event),
      LINES[event.kind],
    );
  });

  rec.step(
    automatonFrame({
      marks: Object.fromEntries(SHAPE.states.map((s) => [s.id, "settled" as VizMark])),
      badges: { n6: "start", n9: "end" },
      tape: regexTape(),
    }),
    `Done: n6 is the start state and n9, the end of the last piece, is the only accepting state. Each symbol and operator added at most two states, so a regex of length m gives an NFA of at most 2m states. Here: ${NFA.states.length} states and ${SHAPE.transitions.length} arrows.`,
    LINES.whole,
  );
  return rec.done();
}

const braces = (states: string[]) => `{${states.join(", ")}}`;

/**
 * The finished NFA reading `input`, following every guess as a set of states (see the NFA lesson).
 *
 * Marks: focus = every state in the current set, and the arrows just taken on a symbol; change = the ε-arrows that
 * widened the set.
 */
export function recordRun(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const mark = (states: string[], value: VizMark) => Object.fromEntries(states.map((s) => [s, value]));
  const epsilonInto = (states: string[], added: string[]) =>
    Object.fromEntries(
      states.flatMap((s) => (NFA.delta[s]?.[EPSILON] ?? []).filter((t) => added.includes(t)).map((t) => [transitionKey(s, t), "change" as VizMark])),
    );

  let current = epsilonClosure(NFA, [NFA.start]);
  rec.step(
    automatonFrame({
      marks: mark(current, "focus"),
      edgeMarks: epsilonInto(current, current),
      tape: inputTape(cells, 0),
    }),
    `Run it on ${input}. Before reading anything, the ε-arrows already reach ${braces(current)}: n7 and n8 are in because (a|b)* may repeat zero times.`,
  );
  cells.forEach((symbol, i) => {
    const moved = moveOn(NFA, current, symbol);
    const next = epsilonClosure(NFA, moved);
    const added = next.filter((s) => !moved.includes(s));
    const taken = Object.fromEntries(
      current.flatMap((s) => (NFA.delta[s]?.[symbol] ?? []).map((t) => [transitionKey(s, t), "focus" as VizMark])),
    );
    rec.step(
      automatonFrame({
        marks: mark(next, "focus"),
        edgeMarks: { ...epsilonInto(next, added), ...taken },
        tape: inputTape(cells, i + 1),
      }),
      `Read ${symbol}: the arrows labeled ${symbol} take ${braces(current.filter((s) => NFA.delta[s]?.[symbol]))} to ${braces(moved)}, and the ε-arrows from there add ${braces(added)}.`,
    );
    current = next;
  });
  const accepted = current.some((s) => NFA.accept.includes(s));
  rec.step(
    automatonFrame({ marks: { ...mark(current, "focus"), ...mark(NFA.accept.filter((s) => current.includes(s)), "settled") }, tape: inputTape(cells, cells.length), result: { accepted } }),
    accepted
      ? `The input is used up and the set contains n9, the accepting state: ${input} matches ${REGEX}.`
      : `The input is used up and n9 is not in the set: ${input} does not match ${REGEX}.`,
  );
  return rec.done();
}
