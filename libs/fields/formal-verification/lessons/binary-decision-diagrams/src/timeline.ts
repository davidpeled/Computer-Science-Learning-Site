import { automatonFrame, createRecorder, defineAutomaton, defineTrace, transitionKey, type AutomatonFrame, type AutomatonShape, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf } from "@cs/formal-verification-shared";
import { countOf, Diagrams, sizeOf } from "./bdd";
import { REACH_SOURCE } from "./source";

/* ─────────────────────────── Shrinking a tree ──────────────────────── */

/** The rule in the picture: a door opens with card (a) and code (b), or with a guard's button (c). */
export const opens = (a: boolean, b: boolean, c: boolean) => (a && b) || c;

/** A node's two ways on, while the tree shrinks. Ids say the answers given so far: "c10" asks c after a = 1, b = 0. */
type Tree = Record<string, [low: string, high: string]>;
const answer = (a: number, b: number, c: number) => (opens(!!a, !!b, !!c) ? "yes" : "no");
export const FULL: Tree = {
  a: ["b0", "b1"],
  b0: ["c00", "c01"],
  b1: ["c10", "c11"],
  c00: [answer(0, 0, 0), answer(0, 0, 1)],
  c01: [answer(0, 1, 0), answer(0, 1, 1)],
  c10: [answer(1, 0, 0), answer(1, 0, 1)],
  c11: [answer(1, 1, 0), answer(1, 1, 1)],
};

/** Removes `gone` and sends every arrow that led to it to `instead`. */
export function redirect(tree: Tree, gone: string, instead: string): Tree {
  const to = (id: string) => (id === gone ? instead : id);
  return Object.fromEntries(Object.entries(tree).filter(([id]) => id !== gone).map(([id, [low, high]]) => [id, [to(low), to(high)]]));
}

export const WITHOUT_C11 = redirect(FULL, "c11", "yes");
export const SHARED_C10 = redirect(WITHOUT_C11, "c10", "c00");
export const SHARED_C01 = redirect(SHARED_C10, "c01", "c00");
export const REDUCED = redirect(SHARED_C01, "b0", "c00");

/** The arrows of a tree with their labels. Two answers that lead to the same place share one arrow. */
const arrowsOf = (tree: Tree) =>
  Object.entries(tree).flatMap(([from, [low, high]]) =>
    low === high
      ? [{ from, to: low, label: "0, 1" }]
      : [
          { from, to: low, label: "0" },
          { from, to: high, label: "1" },
        ],
  );

const DRAWN = [FULL, WITHOUT_C11, SHARED_C10, REDUCED];
const allArrows = new Map(DRAWN.flatMap((tree) => arrowsOf(tree).map((arrow) => [transitionKey(arrow.from, arrow.to), arrow])));

export const DOOR_SHAPE: AutomatonShape = defineAutomaton(
  [
    { id: "a", label: "a", x: 50, y: 14, start: true },
    { id: "b0", label: "b", x: 28, y: 36 },
    { id: "b1", label: "b", x: 72, y: 36 },
    { id: "c00", label: "c", x: 14, y: 60 },
    { id: "c01", label: "c", x: 38, y: 60 },
    { id: "c10", label: "c", x: 60, y: 60 },
    { id: "c11", label: "c", x: 86, y: 60 },
    { id: "no", label: "0", x: 30, y: 86 },
    { id: "yes", label: "1", x: 70, y: 86, accept: true },
  ],
  [...allArrows.values()],
);

const marked = (ids: readonly string[], mark: VizMark): Record<string, VizMark> => Object.fromEntries(ids.map((id) => [id, mark]));

/**
 * The decision tree of the door, shrunk by the two rules to a diagram of three questions.
 *
 * Marks: focus = the questions a step compares; change = the arrows that move; settled = the finished diagram.
 */
export function recordShrink(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const hiddenIn = (tree: Tree) => {
    const kept = new Set(arrowsOf(tree).map((arrow) => transitionKey(arrow.from, arrow.to)));
    return [...DOOR_SHAPE.states.map((s) => s.id).filter((id) => !(id in tree) && id !== "yes" && id !== "no"), ...[...allArrows.keys()].filter((key) => !kept.has(key))];
  };
  const moved = (before: Tree, after: Tree) => {
    const old = new Set(arrowsOf(before).map((arrow) => transitionKey(arrow.from, arrow.to)));
    return arrowsOf(after).map((arrow) => transitionKey(arrow.from, arrow.to)).filter((key) => !old.has(key));
  };
  rec.step(automatonFrame({ hidden: hiddenIn(FULL) }), "A door opens with your card and your code, or when the guard presses a button: (a ∧ b) ∨ c. Ask for a, then b, then c. Follow 0 for no and 1 for yes, down to the answer: 1 opens the door. We already share the two answers at the bottom.");
  rec.step(
    automatonFrame({ marks: marked(["a", "b1", "c10", "yes"], "focus"), edgeMarks: marked(["a>b1", "b1>c10", "c10>yes"], "focus"), hidden: hiddenIn(FULL) }),
    "To look something up, walk down. Card yes, code no, button yes: 1, 0, 1. The door opens.",
  );
  rec.step(
    automatonFrame({ marks: { c11: "focus" }, edgeMarks: { "c11>yes": "focus" }, hidden: hiddenIn(FULL) }),
    "Look at the last c, after card and code were both right. Whatever the button does, the answer is 1. So why ask?",
  );
  rec.step(automatonFrame({ edgeMarks: marked(moved(FULL, WITHOUT_C11), "change"), hidden: hiddenIn(WITHOUT_C11) }), "Rule 1: if both answers lead to the same place, take the question out and go there directly.");
  rec.step(
    automatonFrame({ marks: marked(["c00", "c01", "c10"], "focus"), hidden: hiddenIn(WITHOUT_C11) }),
    "The other three c's are all the same question with the same ways on: 0 leads to 0, and 1 leads to 1. One of them is enough.",
  );
  rec.step(automatonFrame({ marks: { c00: "focus" }, edgeMarks: marked(moved(WITHOUT_C11, SHARED_C10), "change"), hidden: hiddenIn(SHARED_C10) }), "Rule 2: if two questions are the same and lead to the same places, keep one and let every arrow go to it. Here b on the right now shares the c on the left.");
  rec.step(
    automatonFrame({ marks: { c00: "focus" }, edgeMarks: marked(moved(SHARED_C10, REDUCED), "change"), hidden: hiddenIn(REDUCED) }),
    "Share the last double too. Then both answers of the left b lead to that one c, so by rule 1 the b goes as well. Without a card, the code does not matter.",
  );
  rec.step(
    automatonFrame({ marks: marked([...Object.keys(REDUCED), "yes", "no"], "settled"), edgeMarks: marked(arrowsOf(REDUCED).map((arrow) => transitionKey(arrow.from, arrow.to)), "settled"), hidden: hiddenIn(REDUCED), result: { accepted: true, text: "3 questions left of 7" } }),
    "Neither rule applies any more. This is the binary decision diagram of the door. It gives the right answer for all 8 combinations, with 3 questions instead of 7.",
  );
  return rec.done();
}

/* ──────────────────────── Exploring sets of states ─────────────────── */

export const SWITCHES = 10;

export interface Round {
  states: number;
  fresh: number;
  nodes: number;
}

/** From “all switches off”, flip any one switch per move: the set of states reached after each round, as a diagram. */
export function exploreSwitches(count = SWITCHES): Round[] {
  const d = new Diagrams();
  let all = d.yes;
  for (let level = count - 1; level >= 0; level--) all = d.node(level, all, d.no);
  const rounds: Round[] = [{ states: 1, fresh: 1, nodes: sizeOf(all) }];
  for (;;) {
    let more = all;
    for (let level = 0; level < count; level++) more = d.or(more, d.flip(all, level));
    if (more === all) return rounds;
    const before = rounds.at(-1)!.states;
    const states = countOf(more, count);
    rounds.push({ states, fresh: states - before, nodes: sizeOf(more) });
    all = more;
  }
}

const ROUNDS = exploreSwitches();
export const ROUNDS_SHAPE = defineTrace({
  table: {
    label: "States reached",
    corner: "Moves",
    columns: [{ id: "fresh", label: "new" }, { id: "states", label: "in the set" }, { id: "nodes", label: "nodes" }],
    rows: ROUNDS.map((_, i) => ({ id: `r${i}`, label: String(i) })),
  },
});

export const REACH_LINES = {
  start: lineOf(REACH_SOURCE, "let all"),
  more: lineOf(REACH_SOURCE, "const more"),
  stop: lineOf(REACH_SOURCE, "more === all"),
} as const;

/**
 * Ten switches explored with sets as diagrams.
 *
 * Marks: change = the round just done; settled = the whole state space.
 */
export function recordRounds(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const widest = ROUNDS.reduce((best, round, i) => (round.nodes > ROUNDS[best]!.nodes ? i : best), 0);
  const say = (i: number): string => {
    const { states, nodes } = ROUNDS[i]!;
    if (i === 0) return `A panel has ${SWITCHES} switches, all off. That is one state, and its diagram asks for each switch in turn: ${nodes} nodes. A move flips any one switch.`;
    if (i === 1) return `One move from here: any one switch may be on. The set has ${states} states. The code computes it with a few operations on the diagram, and never goes through the states one by one.`;
    if (i === widest) return `Now the set holds ${states} states and the diagram ${nodes} nodes. This is as large as it gets.`;
    if (i === ROUNDS.length - 1) return `The set now holds all ${states.toLocaleString("en-US")} states, and the diagram has ${nodes === 0 ? "no nodes" : `${nodes} nodes`} left: it is just the answer 1. “Everything” is the easiest set to describe.`;
    if (i === widest + 1) return `${states} states, and still ${nodes} nodes. More than half of all states are in the set now.`;
    if (i > widest) return `${states} states, and only ${nodes} nodes. ${i === widest + 2 ? "From here on the diagram shrinks, because what is missing is easier to describe than what is there." : `The set is “not more than ${i} switches on”.`}`;
    return `Up to ${i} switches on: ${states} states in ${nodes} nodes. ${i === 2 ? "A list would have to grow with the states. The diagram grows with how hard the set is to describe." : "Three times the states, and a few more nodes."}`;
  };
  ROUNDS.forEach((_, i) => {
    rec.step(
      { table: { values: ROUNDS.map((round, r) => (r <= i ? [String(round.fresh), String(round.states), String(round.nodes)] : [null, null, null])), rowMarks: { [`r${i}`]: "change" } } },
      say(i),
      i === 0 ? REACH_LINES.start : REACH_LINES.more,
    );
  });
  rec.step(
    {
      table: { values: ROUNDS.map((round) => [String(round.fresh), String(round.states), String(round.nodes)]), rowMarks: { [`r${ROUNDS.length - 1}`]: "settled" } },
      verdict: { holds: true, text: "Nothing new: done" },
    },
    "One more round gives the very same diagram. Equal sets are the same node in memory, so the code sees that with a single comparison, and stops.",
    REACH_LINES.stop,
  );
  return rec.done();
}
