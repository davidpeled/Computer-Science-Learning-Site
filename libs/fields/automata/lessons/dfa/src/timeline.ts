import { createRecorder, type Timeline } from "@cs/visualization";
import { automatonFrame, defineAutomaton, inputTape, lineOf, runDfa, symbols, transitionKey, type AutomatonFrame, type Dfa } from "@cs/automata-shared";
import { SOURCE } from "./source";

/** Binary numbers that are multiples of 3. State rK means "the bits read so far make a number with remainder K". */
export const DFA: Dfa = {
  states: ["r0", "r1", "r2"],
  alphabet: ["0", "1"],
  start: "r0",
  accept: ["r0"],
  delta: {
    r0: { "0": "r0", "1": "r1" },
    r1: { "0": "r2", "1": "r0" },
    r2: { "0": "r1", "1": "r2" },
  },
};

export const MACHINE = defineAutomaton(
  [
    { id: "r0", label: "r0", x: 20, y: 56, start: true, accept: true },
    { id: "r1", label: "r1", x: 50, y: 56 },
    { id: "r2", label: "r2", x: 80, y: 56 },
  ],
  [
    { from: "r0", to: "r0", label: "0" },
    { from: "r0", to: "r1", label: "1" },
    { from: "r1", to: "r0", label: "1" },
    { from: "r1", to: "r2", label: "0" },
    { from: "r2", to: "r1", label: "0" },
    { from: "r2", to: "r2", label: "1" },
  ],
);

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  start: at("let state = dfa.start;"),
  step: [at("for (const symbol of input)"), at("state = dfa.delta[state][symbol];")],
  end: at("return dfa.accept.includes(state);"),
} as const;

/**
 * The DFA reading `input`, one symbol a step. The badge under the current state is the number read so far,
 * which is what the remainder states keep track of.
 *
 * Marks: focus = the current state and the arrow just taken, and the symbol just read; settled = an accepting end.
 */
export function recordRun(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const { path, accepted } = runDfa(DFA, cells);

  rec.step(
    automatonFrame({ marks: { r0: "focus" }, badges: { r0: "n = 0" }, tape: inputTape(cells, 0) }),
    `Start in r0, the start state, before reading anything. The number read so far is 0, and 0 leaves remainder 0 when divided by 3. The input is ${input}.`,
    LINES.start,
  );

  let value = 0;
  cells.forEach((bit, i) => {
    const from = path[i]!;
    const to = path[i + 1]!;
    const before = value;
    value = 2 * value + Number(bit);
    rec.step(
      automatonFrame({
        marks: { [to]: "focus" },
        edgeMarks: { [transitionKey(from, to)]: "focus" },
        badges: { [to]: `n = ${value}` },
        tape: inputTape(cells, i + 1),
      }),
      `Read ${bit}. Appending a bit doubles the number and adds the bit: 2 × ${before} + ${bit} = ${value}, remainder ${value % 3}. The arrow out of ${from} labeled ${bit} goes to ${to}.`,
      LINES.step,
    );
  });

  const end = path.at(-1)!;
  rec.step(
    automatonFrame({
      marks: { [end]: accepted ? "settled" : "focus" },
      badges: { [end]: `n = ${value}` },
      tape: inputTape(cells, cells.length),
      result: { accepted },
    }),
    accepted
      ? `The input is used up and the machine is in ${end}, an accepting state (the double ring). ${input} is ${value}, a multiple of 3: accepted.`
      : `The input is used up and the machine is in ${end}, which is not accepting. ${input} is ${value}, which leaves remainder ${value % 3}: rejected.`,
    LINES.end,
  );
  return rec.done();
}
