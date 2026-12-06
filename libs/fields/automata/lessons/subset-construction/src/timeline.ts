import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { automatonFrame, defineAutomaton, lineOf, transitionKey, type AutomatonFrame, type Nfa } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { keyOf, toDfa } from "./subset";

/** The NFA from the NFA lesson: strings over {a, b} that end in "ab". */
export const NFA: Nfa = {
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

/** The DFA states, named A, B, C in the order the construction finds them. */
export const NAMES: Record<string, string> = { q0: "A", "q0,q1": "B", "q0,q2": "C" };

/**
 * One picture with both machines: the NFA on the left, the DFA on the right. The DFA starts hidden and appears
 * state by state and arrow by arrow as the construction finds them.
 */
export const SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 11, y: 64, start: true },
    { id: "q1", label: "q1", x: 25, y: 30 },
    { id: "q2", label: "q2", x: 39, y: 64, accept: true },
    { id: "A", label: "A", x: 58, y: 36, start: true },
    { id: "B", label: "B", x: 80, y: 76 },
    { id: "C", label: "C", x: 88, y: 36, accept: true, badge: "above" },
  ],
  [
    { from: "q0", to: "q0", label: "a, b", loop: "below" },
    { from: "q0", to: "q1", label: "a" },
    { from: "q1", to: "q2", label: "b" },
    { from: "A", to: "A", label: "b" },
    { from: "A", to: "B", label: "a" },
    { from: "B", to: "B", label: "a", loop: "right" },
    { from: "B", to: "C", label: "b" },
    { from: "C", to: "B", label: "a" },
    { from: "C", to: "A", label: "b" },
  ],
);

const DFA_IDS = ["A", "B", "C"];
const DFA_ARROWS = SHAPE.transitions.filter((t) => DFA_IDS.includes(t.from)).map((t) => transitionKey(t.from, t.to));

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  start: [at("const start = closure(nfa, [nfa.start]);"), at("const sets = [start];")],
  take: at("const set = todo.shift()!;"),
  next: at("const next = closure(nfa, move(nfa, set, symbol));"),
  isNew: [at("sets.push(next);"), at("todo.push(next);")],
  arrow: at("delta[key(set)][symbol] = key(next);"),
  accept: [at("const accept = sets.filter("), at("return { start: key(start)")],
} as const;

const braces = (set: string[]) => `{${set.join(", ")}}`;
const badge = (set: string[]) => `{${set.join(",")}}`;

/**
 * The construction on the "ends in ab" NFA. Every step comes from an event of `toDfa`.
 *
 * Marks: on the NFA, change = the NFA states in the set just computed and focus = the NFA arrows that lead there;
 * on the DFA, focus = the state being worked on, change = what this step adds, settled = finished.
 */
export function recordConstruction(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const shown = new Set<string>();
  const done = new Set<string>();
  const badges: Record<string, string> = {};
  const hidden = () => [...DFA_IDS, ...DFA_ARROWS].filter((id) => !shown.has(id));
  const finished = () => Object.fromEntries([...done].map((id) => [id, "settled" as VizMark]));
  let working = "";

  rec.step(
    automatonFrame({ hidden: hidden() }),
    "On the left, the NFA for strings that end in ab. On the right we will build a DFA for the same language. Each DFA state stands for a set of NFA states: all the states the NFA could be in at once.",
  );

  toDfa(NFA, (event) => {
    if (event.kind === "start") {
      const id = NAMES[keyOf(event.set)]!;
      shown.add(id);
      badges[id] = badge(event.set);
      rec.step(
        automatonFrame({
          marks: { ...Object.fromEntries(event.set.map((q) => [q, "change"])), [id]: "change" },
          hidden: hidden(),
          badges: { ...badges },
        }),
        `Before reading anything the NFA is in its start state and whatever it reaches by ε-moves. Here that is just ${braces(event.set)}, so the DFA starts in a state for that set. Call it ${id}.`,
        LINES.start,
      );
      return;
    }
    if (event.kind === "done") {
      const id = NAMES[keyOf(event.set)]!;
      done.add(id);
      rec.step(
        automatonFrame({ marks: finished(), hidden: hidden(), badges: { ...badges } }),
        `${id} has an arrow for every symbol, so it is finished.${done.size === DFA_IDS.length ? "" : " Take the next set from the to-do list."}`,
        LINES.take,
      );
      return;
    }
    const from = NAMES[keyOf(event.from)]!;
    const to = NAMES[keyOf(event.to)]!;
    const arrow = transitionKey(from, to);
    working = from;
    shown.add(arrow);
    const nfaArrows = event.from.flatMap((q) => (NFA.delta[q]?.[event.symbol] ?? []).map((r) => transitionKey(q, r)));
    let caption = `From ${from} = ${braces(event.from)} on ${event.symbol}, the NFA can reach ${braces(event.to)}.`;
    if (event.isNew) {
      shown.add(to);
      badges[to] = badge(event.to);
      const accepting = event.to.filter((q) => NFA.accept.includes(q));
      caption += ` That set is new, so it becomes a new DFA state, ${to}, and goes on the to-do list.`;
      if (accepting.length) caption += ` It contains ${accepting.join(", ")}, which is accepting, so ${to} is accepting too.`;
    } else {
      caption += ` That set is ${to}, which we already have: just draw the arrow.`;
    }
    rec.step(
      automatonFrame({
        marks: { ...finished(), ...Object.fromEntries(event.to.map((q) => [q, "change"])), [working]: "focus", ...(event.isNew ? { [to]: "change" } : {}) },
        edgeMarks: { ...Object.fromEntries(nfaArrows.map((key) => [key, "focus"])), [arrow]: "change" },
        hidden: hidden(),
        badges: { ...badges },
      }),
      caption,
      event.isNew ? [LINES.next, ...LINES.isNew, LINES.arrow] : [LINES.next, LINES.arrow],
    );
  });

  rec.step(
    automatonFrame({ marks: finished(), hidden: hidden(), badges: { ...badges } }),
    "The to-do list is empty. The DFA has 3 states, out of the 8 sets of NFA states there could have been: only the sets the NFA can actually reach get built. It accepts exactly the strings that end in ab, with one arrow per state and symbol.",
    LINES.accept,
  );
  return rec.done();
}
