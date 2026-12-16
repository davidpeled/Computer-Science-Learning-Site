import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  BLANK,
  automatonFrame,
  defineAutomaton,
  describeTuringMove,
  inputTape,
  runTuring,
  symbols,
  transitionKey,
  turingMoveFrame,
  turingStartFrame,
  type AutomatonFrame,
  type StackFrame,
  type TuringMachine,
} from "@cs/automata-shared";

/**
 * Three machines, one per rung, each meeting the language that the rung above it is needed for:
 *
 *  - a finite automaton that tries aⁿbⁿ and runs out of states,
 *  - a pushdown automaton that tries aⁿbⁿcⁿ and runs out of stack,
 *  - a linear-bounded automaton (a Turing machine that stays on its input) that decides aⁿbⁿcⁿ.
 *
 * Every run comes from the machine's own code below, not from hand-written frames.
 */

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "'s"}`;

// ─── Rung 3: a finite automaton runs out of states ────────────────────────────

/**
 * A finite automaton for aⁿbⁿ that is right up to n = 2. Its states are its whole memory: 0 (nothing read),
 * a1 and a2 (one or two a's waiting), b1 (one b still owed) and ok (balanced). There is no state for a third a,
 * so a2 loops on a: it forgets the extra a. A missing arrow means reject.
 */
export interface PartialDfa {
  start: string;
  accept: string[];
  delta: Record<string, Partial<Record<string, string>>>;
}

export const FINITE: PartialDfa = {
  start: "s0",
  accept: ["s0", "ok"],
  delta: {
    s0: { a: "a1" },
    a1: { a: "a2", b: "ok" },
    a2: { a: "a2", b: "b1" },
    b1: { b: "ok" },
  },
};

/** The states it visits, and whether it accepts. It stops (rejects) at the first symbol with no arrow. */
export function runFinite(dfa: PartialDfa, input: string[]): { path: string[]; accepted: boolean } {
  const path = [dfa.start];
  for (const symbol of input) {
    const next = dfa.delta[path.at(-1)!]?.[symbol];
    if (!next) return { path, accepted: false };
    path.push(next);
  }
  return { path, accepted: dfa.accept.includes(path.at(-1)!) };
}

export const FINITE_SHAPE = defineAutomaton(
  [
    { id: "s0", label: "0", x: 12, y: 52, start: true, accept: true },
    { id: "a1", label: "a1", x: 40, y: 26, badge: "above" },
    { id: "a2", label: "a2", x: 72, y: 26, badge: "above" },
    { id: "ok", label: "ok", x: 40, y: 78, accept: true },
    { id: "b1", label: "b1", x: 72, y: 78 },
  ],
  [
    { from: "s0", to: "a1", label: "a" },
    { from: "a1", to: "a2", label: "a" },
    { from: "a2", to: "a2", label: "a", loop: "right" },
    { from: "a1", to: "ok", label: "b" },
    { from: "a2", to: "b1", label: "b" },
    { from: "b1", to: "ok", label: "b" },
  ],
);

/** What each state remembers, in words, for the captions and the badge under the state. */
const FINITE_MEMORY: Record<string, { badge: string; words: string }> = {
  s0: { badge: "nothing", words: "nothing read yet" },
  a1: { badge: "1 a", words: "one a is waiting for its b" },
  a2: { badge: "2+ a's", words: "two a's are waiting, or more: this state cannot tell" },
  b1: { badge: "owes 1 b", words: "one more b is owed" },
  ok: { badge: "balanced", words: "the a's and b's balance" },
};

export const FINITE_INPUT = "aaabbb";

export function recordFinite(input = FINITE_INPUT): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const { path, accepted } = runFinite(FINITE, cells);
  const at = (state: string, mark: VizMark = "focus") => ({ marks: { [state]: mark }, badges: { [state]: FINITE_MEMORY[state]!.badge } });

  rec.step(
    automatonFrame({ ...at("s0"), tape: inputTape(cells, 0) }),
    `The language is aⁿbⁿ: some a's, then exactly as many b's. A finite automaton's only memory is which state it is in, and this one has five. The input ${input} is in the language. Watch what happens to the third a.`,
  );
  path.slice(1).forEach((state, i) => {
    const from = path[i]!;
    const symbol = cells[i]!;
    const forgot = from === "a2" && state === "a2";
    rec.step(
      automatonFrame({ ...at(state, forgot ? "change" : "focus"), edgeMarks: { [transitionKey(from, state)]: forgot ? "change" : "focus" }, tape: inputTape(cells, i + 1) }),
      forgot
        ? `Read a, the third one. There is no state for "three a's", so the arrow loops back to a2. The machine is in the same state it was in after two a's: it has forgotten one a.`
        : `Read ${symbol}: go to ${FINITE_SHAPE.states.find((s) => s.id === state)!.label}, which means ${FINITE_MEMORY[state]!.words}.`,
    );
  });
  const end = path.at(-1)!;
  const stuck = path.length - 1 < cells.length;
  const tape = inputTape(cells, path.length - 1);
  rec.step(
    automatonFrame({
      marks: { [end]: "change" },
      badges: { [end]: FINITE_MEMORY[end]!.badge },
      tape: stuck ? { ...tape, marks: { ...tape.marks, [path.length - 1]: "change" } } : tape,
      result: { accepted, text: accepted ? "Accepted" : "Rejected, wrongly" },
    }),
    stuck
      ? `The machine thinks the a's and b's already balance, so the last b has no arrow: it rejects ${input}, which is in the language. Adding a state for three a's only moves the problem to four. Any fixed number of states runs out, because n has no limit. That is why aⁿbⁿ is not regular.`
      : `It ends in ${end}: ${accepted ? "accepted" : "rejected"}.`,
  );
  return rec.done();
}

// ─── Rung 2: a stack runs out on aⁿbⁿcⁿ ──────────────────────────────────────

/** One move of a pushdown automaton: read a symbol (or nothing), pop the top (or nothing), push (or nothing). */
export interface PushRule {
  from: string;
  to: string;
  read: string;
  pop: string;
  push: string;
}

/**
 * The best a stack can do with aⁿbⁿcⁿ. It pushes $ to mark the bottom, an A for every a, pops one for every b,
 * and reads c's only while $ is on top. That checks a's against b's, but by then the count is used up, so it
 * cannot check the c's: it accepts aⁿbⁿc⁺ (and ε), a different language.
 */
export const PUSHDOWN: { start: string; accept: string[]; rules: PushRule[] } = {
  start: "q0",
  accept: ["q0", "q3"],
  rules: [
    { from: "q0", to: "q1", read: "", pop: "", push: "$" },
    { from: "q1", to: "q1", read: "a", pop: "", push: "A" },
    { from: "q1", to: "q2", read: "b", pop: "A", push: "" },
    { from: "q2", to: "q2", read: "b", pop: "A", push: "" },
    { from: "q2", to: "q3", read: "c", pop: "$", push: "$" },
    { from: "q3", to: "q3", read: "c", pop: "$", push: "$" },
  ],
};

const eps = (s: string) => s || "ε";
export const pushLabel = (rule: PushRule) => `${eps(rule.read)},${eps(rule.pop)}→${eps(rule.push)}`;

export interface PushConfig {
  state: string;
  read: number;
  stack: string[];
}

/**
 * Runs the (deterministic) machine: at most one rule fits each configuration. The ε-move is taken only at the
 * start. Returns every configuration and the rule taken to reach it.
 */
export function runPushdown(input: string[]): { configs: PushConfig[]; rules: PushRule[]; accepted: boolean } {
  const configs: PushConfig[] = [{ state: PUSHDOWN.start, read: 0, stack: [] }];
  const rules: PushRule[] = [];
  for (;;) {
    const c = configs.at(-1)!;
    const top = c.stack.at(-1) ?? "";
    const rule = PUSHDOWN.rules.find(
      (r) => r.from === c.state && (r.read === "" ? c.read === 0 && input.length > 0 : r.read === input[c.read]) && (r.pop === "" || r.pop === top),
    );
    if (!rule) break;
    const stack = rule.pop ? c.stack.slice(0, -1) : [...c.stack];
    if (rule.push) stack.push(rule.push);
    rules.push(rule);
    configs.push({ state: rule.to, read: c.read + (rule.read ? 1 : 0), stack });
  }
  const end = configs.at(-1)!;
  return { configs, rules, accepted: end.read === input.length && PUSHDOWN.accept.includes(end.state) };
}

const ruleBetween = (from: string, to: string) => pushLabel(PUSHDOWN.rules.find((r) => r.from === from && r.to === to)!);

export const PUSHDOWN_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 12, y: 62, start: true, accept: true },
    { id: "q1", label: "q1", x: 37, y: 62 },
    { id: "q2", label: "q2", x: 62, y: 62 },
    { id: "q3", label: "q3", x: 87, y: 62, accept: true },
  ],
  [
    { from: "q0", to: "q1", label: ruleBetween("q0", "q1") },
    { from: "q1", to: "q1", label: ruleBetween("q1", "q1") },
    { from: "q1", to: "q2", label: ruleBetween("q1", "q2") },
    { from: "q2", to: "q2", label: ruleBetween("q2", "q2") },
    { from: "q2", to: "q3", label: ruleBetween("q2", "q3") },
    { from: "q3", to: "q3", label: ruleBetween("q3", "q3") },
  ],
);

export const PUSHDOWN_INPUT = "aabbc";

export function recordPushdown(input = PUSHDOWN_INPUT): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const run = runPushdown(cells);
  const stackOf = (config: PushConfig, rule?: PushRule): StackFrame => {
    const top = config.stack.length - 1;
    const marks: Partial<Record<number, VizMark>> = {};
    if (rule?.push && rule.push !== rule.pop && top >= 0) marks[top] = "change";
    else if (top >= 0 && rule) marks[top] = "focus";
    return { cells: config.stack, marks };
  };

  rec.step(
    automatonFrame({ marks: { q0: "focus" }, stack: { cells: [] }, tape: inputTape(cells, 0) }),
    `One rung up, a pushdown automaton has a stack, so it can count. The target is now aⁿbⁿcⁿ: equal numbers of a's, b's and c's. The input ${input} has two a's, two b's and one c, so it is not in the language. Each arrow reads, pops, pushes: "a,ε→A" reads an a, pops nothing, pushes an A.`,
  );
  run.rules.forEach((rule, i) => {
    const config = run.configs[i + 1]!;
    const as = config.stack.filter((s) => s === "A").length;
    const frame = automatonFrame({
      marks: { [config.state]: "focus" },
      edgeMarks: { [transitionKey(rule.from, rule.to)]: "focus" },
      stack: stackOf(config, rule),
      tape: inputTape(cells, config.read),
    });
    if (rule.push === "$" && rule.pop === "") rec.step(frame, "Push $ to mark the bottom of the stack, so the machine can tell when it is empty.");
    else if (rule.push === "A") rec.step(frame, `Read a: push an A. The stack holds ${plural(as, "A")}, one per a. This is memory without a limit.`);
    else if (rule.pop === "A")
      rec.step(frame, `Read b: pop an A to pay for it. ${as ? `${plural(as, "A")} left.` : "Every A is gone: the b's matched the a's. But the count of a's went with them."}`);
    else
      rec.step(
        { ...frame, marks: { [config.state]: "change" } },
        `Read c. To check it against the a's, the machine would need the A's, and they were popped to check the b's. Only $ is left, so all it can do is let c's through.`,
      );
  });
  const end = run.configs.at(-1)!;
  rec.step(
    automatonFrame({
      marks: { [end.state]: "change" },
      stack: { cells: end.stack },
      tape: inputTape(cells, end.read),
      result: { accepted: run.accepted, text: run.accepted ? "Accepted, wrongly" : "Rejected" },
    }),
    run.accepted
      ? `It accepts ${input}, which has fewer c's than a's. Moving the pops to the c's would break the b's instead. One stack can check one count against another, never two. aⁿbⁿcⁿ is not context-free: the pumping lemma for context-free languages proves it.`
      : `It rejects ${input}.`,
  );
  return rec.done();
}

// ─── Rung 1: a tape the size of the input ─────────────────────────────────────

/** The order the rules of one arrow are listed in. */
export const BOUNDED_SYMBOLS = ["a", "b", "c", "x", "y", "z", BLANK];

/**
 * aⁿbⁿcⁿ on a tape the size of the input. Each pass crosses off one a (x), one b (y) and one c (z), then walks
 * back to the left end. When no a is left, q5 checks that only y's and z's remain. It never writes outside its
 * input: the blanks on either side of it are only read, as end markers. A missing rule means reject.
 */
export const BOUNDED: TuringMachine = {
  states: ["q0", "q1", "q2", "q3", "q4", "q5", "acc", "rej"],
  alphabet: ["a", "b", "c"],
  start: "q0",
  accept: "acc",
  reject: "rej",
  delta: {
    q0: { a: { write: "x", move: "R", to: "q1" }, x: { write: "x", move: "R", to: "q0" }, y: { write: "y", move: "R", to: "q5" }, [BLANK]: { write: BLANK, move: "L", to: "acc" } },
    q1: { a: { write: "a", move: "R", to: "q1" }, b: { write: "y", move: "R", to: "q2" }, y: { write: "y", move: "R", to: "q1" } },
    q2: { b: { write: "b", move: "R", to: "q2" }, c: { write: "z", move: "L", to: "q3" }, z: { write: "z", move: "R", to: "q2" } },
    q3: { a: { write: "a", move: "L", to: "q4" }, b: { write: "b", move: "L", to: "q3" }, x: { write: "x", move: "L", to: "q4" }, y: { write: "y", move: "L", to: "q3" }, z: { write: "z", move: "L", to: "q3" } },
    q4: { a: { write: "a", move: "L", to: "q4" }, x: { write: "x", move: "L", to: "q4" }, [BLANK]: { write: BLANK, move: "R", to: "q0" } },
    q5: { y: { write: "y", move: "R", to: "q5" }, z: { write: "z", move: "R", to: "q5" }, [BLANK]: { write: BLANK, move: "L", to: "acc" } },
  },
};

/** What each working state is doing, for the captions. */
const BOUNDED_PURPOSE: Record<string, string> = {
  q0: "skip the x's and cross off the next a",
  q1: "run right to the first b and cross it off",
  q2: "run right to the first c and cross it off",
  q3: "walk back left over the b's, y's and z's",
  q4: "walk on to the left end",
  q5: "no a is left: check that only y's and z's remain",
};

export const BOUNDED_SHAPE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 12, y: 52, start: true },
    { id: "q1", label: "q1", x: 38, y: 22 },
    { id: "q2", label: "q2", x: 68, y: 22 },
    { id: "q3", label: "q3", x: 68, y: 56 },
    { id: "q4", label: "q4", x: 40, y: 56 },
    { id: "q5", label: "q5", x: 40, y: 86 },
    { id: "acc", label: "acc", x: 12, y: 86, accept: true },
    { id: "rej", label: "rej", x: 90, y: 86 },
  ],
  [
    { from: "q0", to: "q0", label: "x→R", loop: "above" },
    { from: "q0", to: "q1", label: "a→x,R" },
    { from: "q0", to: "q5", label: "y→R" },
    { from: "q0", to: "acc", label: "␣→L" },
    { from: "q1", to: "q1", label: "a,y→R", loop: "above" },
    { from: "q1", to: "q2", label: "b→y,R" },
    { from: "q2", to: "q2", label: "b,z→R", loop: "above" },
    { from: "q2", to: "q3", label: "c→z,L" },
    { from: "q3", to: "q3", label: "b,y,z→L", loop: "right" },
    { from: "q3", to: "q4", label: "a,x→L" },
    { from: "q4", to: "q4", label: "a,x→L", loop: "below" },
    { from: "q4", to: "q0", label: "␣→R" },
    { from: "q5", to: "q5", label: "y,z→R", loop: "right" },
    { from: "q5", to: "acc", label: "␣→L" },
  ],
);

export const BOUNDED_INPUT = "aabbcc";

export function recordBounded(input = BOUNDED_INPUT): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const run = runTuring(BOUNDED, symbols(input));
  rec.step(
    turingStartFrame(run.start),
    `One more rung: a machine that can read its tape in both directions and write on it, but only on the cells its input came in. That is a linear-bounded automaton. It decides aⁿbⁿcⁿ by crossing off one a, one b and one c per pass. The input is ${input}.`,
  );
  let passes = 0;
  for (const move of run.moves) {
    const entering = move.after.state !== move.before.state;
    if (move.before.state === "q0" && move.after.state === "q1") passes += 1;
    const purpose = BOUNDED_PURPOSE[move.after.state];
    let caption = describeTuringMove(BOUNDED, move);
    if (entering && purpose) caption += ` Now ${purpose}.`;
    if (move.before.state === "q0" && move.after.state === "q1") caption += ` Pass ${passes}.`;
    if (move.before.state === "q2" && move.after.state === "q3") caption += ` One a, one b and one c are crossed off: ${tapeOf(move.after.tape)}.`;
    if (move.read === BLANK && move.rule && move.rule.to !== BOUNDED.accept) caption += " That blank is the left end marker: the machine turns around there.";
    if (move.read === BLANK && move.rule?.to === BOUNDED.accept) caption += " That blank is the right end marker: the machine read it, and never wrote outside its input.";
    rec.step(turingMoveFrame(BOUNDED, move), caption);
  }
  const verdict =
    run.outcome === "accept"
      ? `Accepted, with every a, b and c crossed off in step. The machine only rewrote the cells it was given: memory as large as the input, and no larger. Every context-sensitive language can be decided this way, and that is rung 1.`
      : `${input} is not in aⁿbⁿcⁿ: rejected.`;
  rec.step(turingMoveFrame(BOUNDED, run.moves.at(-1)!), verdict);
  return rec.done();
}

const tapeOf = (tape: string[]) => tape.filter((s) => s !== BLANK).join("");
