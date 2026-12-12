import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { automatonFrame, defineAutomaton, inputTape, lineOf, symbols, transitionKey, type AutomatonFrame, type StackFrame } from "@cs/automata-shared";
import { ruleLabel, runPda, type Pda, type PdaConfig, type PdaRule } from "./pda";
import { SOURCE } from "./source";

/**
 * aⁿbⁿ (n ≥ 0). q0 pushes the bottom marker $, q1 pushes an A for every a, q2 pops one for every b, and q3 is
 * reached only when $ is back on top, so every a was matched. q0 accepts too, for the empty string.
 */
export const PDA: Pda = {
  states: ["q0", "q1", "q2", "q3"],
  start: "q0",
  accept: ["q0", "q3"],
  rules: [
    { from: "q0", to: "q1", read: "", pop: "", push: "$" },
    { from: "q1", to: "q1", read: "a", pop: "", push: "A" },
    { from: "q1", to: "q2", read: "b", pop: "A", push: "" },
    { from: "q2", to: "q2", read: "b", pop: "A", push: "" },
    { from: "q2", to: "q3", read: "", pop: "$", push: "" },
  ],
};

const label = (from: string, to: string) => ruleLabel(PDA.rules.find((r) => r.from === from && r.to === to)!);

export const MACHINE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 16, y: 62, start: true, accept: true },
    { id: "q1", label: "q1", x: 40, y: 62 },
    { id: "q2", label: "q2", x: 64, y: 62 },
    { id: "q3", label: "q3", x: 88, y: 62, accept: true },
  ],
  [
    { from: "q0", to: "q1", label: label("q0", "q1") },
    { from: "q1", to: "q1", label: label("q1", "q1") },
    { from: "q1", to: "q2", label: label("q1", "q2") },
    { from: "q2", to: "q2", label: label("q2", "q2") },
    { from: "q2", to: "q3", label: label("q2", "q3") },
  ],
);

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  begin: at("const stack: string[] = [];"),
  bottom: at('stack.push("$");'),
  push: at('stack.push("A");'),
  pop: [at("stack.pop();"), at('state = "q2";')],
  stuck: at("return false;"),
  end: at('return stack.at(-1) === "$";'),
} as const;

/** The stack after a move: the cell just pushed in `change`, or after a pop the new top in `focus`. */
function stackOf(config: PdaConfig, rule?: PdaRule): StackFrame {
  const top = config.stack.length - 1;
  const marks: Partial<Record<number, VizMark>> = {};
  if (rule?.push && top >= 0) marks[top] = "change";
  else if (rule?.pop && top >= 0) marks[top] = "focus";
  return { cells: config.stack, marks };
}

const count = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * The PDA reading `input`: one step per move, then the verdict. A rejected input ends where the machine got stuck.
 *
 * Marks: focus = the current state, the arrow just taken and the symbol just read; change = a symbol just pushed;
 * focus on the stack = the top after a pop; settled = an accepting end.
 */
export function recordRun(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const run = runPda(PDA, cells);
  const shown = input || "the empty string";

  rec.step(
    automatonFrame({ marks: { q0: "focus" }, stack: { cells: [] }, tape: inputTape(cells, 0) }),
    `Start in q0 with an empty stack. The input is ${shown}. Each arrow says what it reads, what it pops off the top of the stack and what it pushes: "a,ε→A" reads an a, pops nothing and pushes an A.`,
    LINES.begin,
  );

  run.rules.forEach((rule, index) => {
    const config = run.configs[index + 1]!;
    const left = config.stack.filter((s) => s === "A").length;
    const frame = automatonFrame({
      marks: { [config.state]: "focus" },
      edgeMarks: { [transitionKey(rule.from, rule.to)]: "focus" },
      stack: stackOf(config, rule),
      tape: inputTape(cells, config.read),
    });
    if (rule.push === "$") {
      rec.step(frame, "Read nothing and push $, a marker for the bottom of the stack, so the machine can tell later when every A is gone. Now in q1.", LINES.bottom);
    } else if (rule.push === "A") {
      rec.step(frame, `Read a: push an A. The stack now holds ${count(left, "A")}, one for every a read so far.`, LINES.push);
    } else if (rule.pop === "A") {
      rec.step(frame, `Read b: pop an A to match it with an a. ${left ? `${count(left, "A")} still to match.` : "Every A is matched, and $ is on top again."} Now in q2.`, LINES.pop);
    } else {
      const done = config.read === cells.length;
      rec.step(
        frame,
        done
          ? "Read nothing and pop $: it is on top only when every a was matched by a b. Now in q3."
          : `$ is on top, so the machine may pop it and move to q3, but ${cells.length - config.read === 1 ? "a symbol is" : "symbols are"} still left to read.`,
        done ? LINES.end : undefined,
      );
    }
  });

  const end = run.configs.at(-1)!;
  const top = end.stack.at(-1);
  if (run.accepted) {
    rec.step(
      automatonFrame({ marks: { [end.state]: "settled" }, stack: { cells: end.stack }, tape: inputTape(cells, cells.length), result: { accepted: true } }),
      `The whole input is read and the machine is in ${end.state}, an accepting state: ${shown} is accepted. ${input ? "The stack checked that the a's and b's balance, which no DFA can do." : ""}`.trim(),
      LINES.end,
    );
  } else if (end.read < cells.length) {
    const next = cells[end.read]!;
    rec.step(
      automatonFrame({ marks: { [end.state]: "change" }, stack: { cells: end.stack, marks: top ? { [end.stack.length - 1]: "focus" } : {} }, tape: { ...inputTape(cells, end.read), marks: { ...inputTape(cells, end.read).marks, [end.read]: "change" } }, result: { accepted: false } }),
      `Stuck: the next symbol is ${next}, the top of the stack is ${top ?? "nothing"}, and no arrow out of ${end.state} reads ${next} with that on top. A PDA that cannot move rejects: ${input} is rejected.`,
      LINES.stuck,
    );
  } else {
    const left = end.stack.filter((s) => s === "A").length;
    rec.step(
      automatonFrame({ marks: { [end.state]: "change" }, stack: { cells: end.stack, marks: { [end.stack.length - 1]: "change" } }, tape: inputTape(cells, cells.length), result: { accepted: false } }),
      `The input is used up in ${end.state}, which is not accepting: the stack still holds ${count(left, "A")}, ${left === 1 ? "an a" : "a's"} never matched by a b. ${input} is rejected.`,
      LINES.end,
    );
  }
  return rec.done();
}
