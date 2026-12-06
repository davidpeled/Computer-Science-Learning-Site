import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { automatonFrame, defineAutomaton, runDfa, symbols, transitionKey, type AutomatonFrame, type Dfa, type TapeFrame, type TapeGroup } from "@cs/automata-shared";
import { firstLoop, isAnBn, pump, type Split } from "./pumping";

/** Strings over {a, b} whose number of a's is a multiple of 3. zK means "K a's so far, mod 3". */
export const DFA: Dfa = {
  states: ["z0", "z1", "z2"],
  alphabet: ["a", "b"],
  start: "z0",
  accept: ["z0"],
  delta: {
    z0: { a: "z1", b: "z0" },
    z1: { a: "z2", b: "z1" },
    z2: { a: "z0", b: "z2" },
  },
};

export const SHAPE = defineAutomaton(
  [
    { id: "z0", label: "z0", x: 22, y: 64, start: true, accept: true },
    { id: "z1", label: "z1", x: 50, y: 26, badge: "right" },
    { id: "z2", label: "z2", x: 78, y: 64, badge: "right" },
  ],
  [
    { from: "z0", to: "z0", label: "b", loop: "below" },
    { from: "z0", to: "z1", label: "a" },
    { from: "z1", to: "z1", label: "b" },
    { from: "z1", to: "z2", label: "a" },
    { from: "z2", to: "z2", label: "b", loop: "below" },
    { from: "z2", to: "z0", label: "a" },
  ],
);

/** An empty picture: the game has no machine to draw, only strings. */
export const NO_MACHINE = defineAutomaton([], []);

export const LOOP_INPUT = "aaab";
const P = DFA.states.length;

function tape(s: string, groups: TapeGroup[] = [], marks: Partial<Record<number, VizMark>> = {}, label = "s"): TapeFrame {
  return { label, cells: symbols(s), groups, marks };
}

/** Brackets for x yⁱ z, leaving out empty parts. */
function pumpedGroups(split: Split, i: number, zLength: number): TapeGroup[] {
  const groups: TapeGroup[] = [];
  let at = 0;
  if (split.x) groups.push({ from: 0, to: split.x - 1, label: "x" });
  at = split.x;
  for (let k = 0; k < i; k++) {
    groups.push({ from: at, to: at + split.y - 1, label: "y", mark: "focus" });
    at += split.y;
  }
  if (zLength) groups.push({ from: at, to: at + zLength - 1, label: "z" });
  return groups;
}

/**
 * Why pumping works: a DFA with p states reads p symbols, visits p + 1 states, so one repeats. The symbols read
 * around that loop can be read again, or skipped, and the run still ends in the same state.
 *
 * Marks: focus = the current state and arrow; change = the state visited twice; accent = the loop's arrows.
 */
export function recordLoop(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const found = firstLoop(DFA, LOOP_INPUT)!;
  const { split, path } = found;
  const cells = symbols(LOOP_INPUT);
  const visits: Record<string, number[]> = {};
  const badges = () => Object.fromEntries(Object.entries(visits).map(([state, at]) => [state, `after ${at.join(",")}`]));
  const head = (read: number): TapeFrame => ({ ...tape(LOOP_INPUT, [], Object.fromEntries(cells.slice(0, read).map((_, i) => [i, i === read - 1 ? "focus" : "dim"]))), head: read });

  visits.z0 = [0];
  rec.step(
    automatonFrame({ marks: { z0: "focus" }, badges: badges(), tape: head(0) }),
    `This DFA accepts strings whose number of a's is a multiple of 3. It has p = ${P} states. Take any accepted string at least p long, say s = ${LOOP_INPUT}, and watch which states it visits. The badges count symbols read.`,
  );
  for (let i = 0; i < split.x + split.y; i++) {
    const to = path[i + 1]!;
    (visits[to] ??= []).push(i + 1);
    const repeat = visits[to]!.length > 1;
    rec.step(
      automatonFrame({
        marks: { [to]: repeat ? "change" : "focus" },
        edgeMarks: { [transitionKey(path[i]!, to)]: "focus" },
        badges: badges(),
        tape: head(i + 1),
      }),
      repeat
        ? `Read ${cells[i]}: back in ${to}. It had to happen: reading ${P} symbols visits ${P + 1} states, and there are only ${P}, so some state comes up twice (the pigeonhole principle).`
        : `Read ${cells[i]}: now in ${to}.`,
    );
  }

  const loopArrows = Object.fromEntries(
    path.slice(split.x, split.x + split.y).map((from, k) => [transitionKey(from, path[split.x + k + 1]!), "accent" as VizMark]),
  );
  const zLength = LOOP_INPUT.length - split.x - split.y;
  rec.step(
    automatonFrame({ marks: { z0: "change" }, edgeMarks: loopArrows, badges: badges(), tape: tape(LOOP_INPUT, pumpedGroups(split, 1, zLength)) }),
    `Name the parts. x is what was read before the loop (here nothing), y is what was read around the loop (${LOOP_INPUT.slice(split.x, split.x + split.y)}), z is the rest (${LOOP_INPUT.slice(split.x + split.y)}). The loop starts and ends in the same state, so the machine cannot tell how many times it went round.`,
  );

  for (const i of [2, 0]) {
    const pumped = pump(LOOP_INPUT, split, i);
    const { accepted } = runDfa(DFA, symbols(pumped));
    rec.step(
      automatonFrame({
        marks: { z0: "settled" },
        edgeMarks: loopArrows,
        tape: tape(pumped, pumpedGroups(split, i, zLength), {}, `xy${i === 2 ? "²" : "⁰"}z`),
        result: { accepted, text: accepted ? "In L" : "Not in L" },
      }),
      i === 2
        ? `So go round twice: x y y z = ${pumped}. The run ends in the same state as before, so it is accepted too.`
        : `Or skip the loop: x z = ${pumped}. Accepted again. Any accepted string at least p long can be pumped like this, in any regular language. That is the pumping lemma.`,
    );
  }
  return rec.done();
}

export const GAME_P = 4;
export const GAME_S = "a".repeat(GAME_P) + "b".repeat(GAME_P);
export const GAME_SPLIT: Split = { x: 1, y: 2 };

/**
 * The game for aⁿbⁿ, on strings only: the opponent picks p and the split, you pick s and how many times to pump.
 *
 * Marks: focus = the first p cells (where y must lie), and the copies of y.
 */
export function recordGame(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const firstP = Object.fromEntries(Array.from({ length: GAME_P }, (_, i) => [i, "focus" as VizMark]));
  const verdict = (s: string) => ({ accepted: isAnBn(s), text: isAnBn(s) ? "In L" : "Not in L" });
  const zLength = GAME_S.length - GAME_SPLIT.x - GAME_SPLIT.y;

  rec.step(
    automatonFrame({ tape: tape(GAME_S), result: verdict(GAME_S) }),
    `Suppose L = aⁿbⁿ (some a's, then as many b's) were regular. Then the pumping lemma gives it a pumping length p. The opponent picks p, say ${GAME_P}. You pick a string in L at least p long: s = aᵖbᵖ = ${GAME_S}.`,
  );
  rec.step(
    automatonFrame({ tape: tape(GAME_S, [], firstP), result: verdict(GAME_S) }),
    `The opponent splits s into x y z, with y not empty and x y within the first p = ${GAME_P} symbols. Those are all a's, so whatever the opponent picks, y is made of a's only. This is why s was chosen with p a's in front.`,
  );
  rec.step(
    automatonFrame({ tape: tape(GAME_S, pumpedGroups(GAME_SPLIT, 1, zLength)), result: verdict(GAME_S) }),
    `Say the opponent picks x = a, y = aa, z = abbbb. If L were regular, x yⁱ z would be in L for every i.`,
  );
  for (const i of [2, 0]) {
    const pumped = pump(GAME_S, GAME_SPLIT, i);
    const as = [...pumped].filter((c) => c === "a").length;
    rec.step(
      automatonFrame({ tape: tape(pumped, pumpedGroups(GAME_SPLIT, i, zLength), {}, `xy${i === 2 ? "²" : "⁰"}z`), result: verdict(pumped) }),
      i === 2
        ? `You pump with i = 2: x y y z = ${pumped}, with ${as} a's and ${GAME_P} b's. Not in L.`
        : `i = 0 works too: x z = ${pumped}, with ${as} a's and ${GAME_P} b's. Not in L.`,
    );
  }
  rec.step(
    automatonFrame({ tape: tape(GAME_S, [], firstP) }),
    "Any other split fails the same way: y is some a's, so pumping changes the number of a's and not the number of b's. Whatever p and split the opponent picks, you win. So the assumption was wrong: aⁿbⁿ is not regular, and no DFA, NFA or regex can recognize it.",
  );
  return rec.done();
}
