import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  augment,
  defineTrace,
  END,
  lineOf,
  LR_GRAMMAR,
  lrParse,
  parseGrammar,
  readInput,
  showAction,
  showItem,
  showProduction,
  slrConflicts,
  slrTable,
  TERMINAL_ORDER,
  traceCellKey,
  type TraceFrame,
  type TraceShape,
} from "@cs/compilation-shared";
import { PARSER_SOURCE } from "./source";

export const GRAMMAR = LR_GRAMMAR;
export const SLR = slrTable(GRAMMAR);
export const AUGMENTED = augment(GRAMMAR);

/** The textbook's example input (figure 4.38), and one with a syntax error. */
export const EXAMPLE = ["id", "*", "id", "+", "id"];
export const BROKEN = ["id", "+", ")"];

const id = (symbol: string) => ({ "+": "plus", "*": "times", "(": "open", ")": "close", $: "end" })[symbol] ?? symbol;

export const SHAPE: TraceShape = defineTrace({
  stack: { label: "Stack" },
  input: { label: "Input" },
  table: {
    label: "SLR table",
    corner: "State",
    columns: [...TERMINAL_ORDER.map((t) => ({ id: id(t), label: t })), ...GRAMMAR.nonterminals.map((n) => ({ id: `goto-${n}`, label: n }))],
    rows: SLR.automaton.states.map((_, state) => ({ id: `s${state}`, label: String(state) })),
  },
  output: { label: "Reductions" },
});

export const TABLE_VALUES = SLR.automaton.states.map((_, state) => [
  ...TERMINAL_ORDER.map((t) => (SLR.action[state]!.get(t) ?? []).map(showAction).join("/")),
  ...GRAMMAR.nonterminals.map((n) => (SLR.goto[state]!.has(n) ? String(SLR.goto[state]!.get(n)) : "")),
]);

/** The items of a state, as the textbook lists them. */
export const itemsOf = (state: number) => SLR.automaton.states[state]!.map((item) => showItem(AUGMENTED, item));

/** The textbook's grammar that is not SLR (example 4.48): assignments through pointers, as in C. */
export const NOT_SLR = parseGrammar("S → L = R | R\nL → * R | id\nR → L");

const line = (needle: string) => lineOf(PARSER_SOURCE, needle);
export const LINES = {
  start: line("const states = [0]"),
  lookup: line("const act = t.action"),
  error: line("if (!act) throw"),
  shift: line("states.push(act.state)"),
  pop: line("states.length -= p.body.length"),
  goto: line("states.push(t.goto"),
  accept: line("else return reductions"),
} as const;

/**
 * Runs the SLR parser on `tokens` and records one step per move: the stack (states, each with the grammar symbol
 * it was reached on) and the input before the move, and the move above them, as in the textbook's figure 4.38.
 *
 * Marks: focus = the top state, the next token and the ACTION cell; accent = the GOTO cell a reduction uses;
 * change = the states just pushed and the reduction just made; dim = input already read; settled = the end.
 */
export function recordLR(tokens: string[]): Timeline<TraceFrame> {
  const input = [...tokens, END];
  const rec = createRecorder<TraceFrame>();
  const reductions: string[] = [];
  let fresh = 0;
  for (const [k, step] of lrParse(SLR, tokens).entries()) {
    const top = step.states.at(-1)!;
    const next = input[step.read]!;
    const read = readInput(input, step.read);
    for (let i = 0; i < step.read; i++) read.marks![i] = "dim";
    read.marks![step.read] = "focus";
    const stackMarks: Partial<Record<number, VizMark>> = {};
    for (let i = step.states.length - fresh; i < step.states.length; i++) stackMarks[i] = "change";
    stackMarks[step.states.length - 1] = "focus";
    const actionCell = traceCellKey(`s${top}`, id(next));
    const frame = (patch: { action?: TraceFrame["action"]; cellMarks?: Record<string, VizMark>; verdict?: TraceFrame["verdict"]; outputMarks?: Record<number, VizMark> }): TraceFrame => ({
      ...(patch.action && { action: patch.action }),
      stack: { cells: step.states.map((state, i) => (i === 0 ? { text: String(state) } : { text: String(state), note: step.symbols[i - 1]! })), marks: stackMarks },
      input: read,
      table: { values: TABLE_VALUES.map((row) => [...row]), cellMarks: patch.cellMarks ?? { [actionCell]: "focus" } },
      output: { lines: [...reductions], ...(patch.outputMarks && { marks: patch.outputMarks }) },
      ...(patch.verdict && { verdict: patch.verdict }),
    });
    const intro = k === 0 ? "The stack starts with state 0, the state before anything is read. " : "";
    if (step.kind === "shift") {
      rec.step(
        frame({ action: { text: `shift ${next}, go to ${step.target}`, mark: "change" } }),
        `${intro}State ${top} with ${next} next: the table says s${step.target}. Shift: read ${next} and push state ${step.target}, which remembers that ${next} was just seen.`,
        LINES.shift,
      );
      fresh = 1;
    } else if (step.kind === "reduce") {
      const p = AUGMENTED.productions[step.production!]!;
      const exposed = step.states[step.states.length - 1 - p.body.length]!;
      reductions.push(showProduction(p));
      rec.step(
        frame({
          action: { text: `reduce by ${showProduction(p)}`, mark: "change" },
          cellMarks: { [actionCell]: "focus", [traceCellKey(`s${exposed}`, `goto-${p.head}`)]: "accent" },
          outputMarks: { [reductions.length - 1]: "change" },
        }),
        `${intro}State ${top} with ${next} next says r${step.production}: the top of the stack is ${p.body.join(" ")}, a whole ${p.head}. Pop ${p.body.length} ${p.body.length === 1 ? "state" : "states"}, which uncovers state ${exposed}; GOTO(${exposed}, ${p.head}) is ${step.target}, so push ${step.target}.`,
        [LINES.pop, LINES.goto],
      );
      fresh = 1;
    } else if (step.kind === "accept") {
      rec.step(
        {
          ...frame({ cellMarks: { [actionCell]: "settled" }, outputMarks: Object.fromEntries(reductions.map((_, i) => [i, "settled" as VizMark])), verdict: { holds: true, text: `Accepted: ${tokens.length} tokens, ${reductions.length} reductions` } }),
          input: { cells: input, head: input.length - 1, marks: Object.fromEntries(input.map((_, i) => [i, "settled" as VizMark])) },
        },
        `State 1 with $ next: accept. The whole input has been reduced to ${GRAMMAR.start}. Read bottom to top, the reductions are a rightmost derivation of the input.`,
        LINES.accept,
      );
    } else {
      rec.step(
        frame({ action: { text: `error on ${next}`, mark: "change" }, cellMarks: { [actionCell]: "change" }, verdict: { holds: false, text: `Syntax error at token ${step.read + 1}, ${next}` } }),
        `State ${top} has no entry for ${next}: nothing that has been read so far can be followed by ${next}. The parser stops with a syntax error, as early as an LL parser would.`,
        LINES.error,
      );
    }
  }
  return rec.done();
}

/** The conflict the SLR construction finds in NOT_SLR, in words. */
export function notSlrConflict() {
  const table = slrTable(NOT_SLR);
  const [conflict] = slrConflicts(table);
  if (!conflict) throw new Error("The grammar should not be SLR.");
  const g = table.automaton.grammar;
  return {
    state: conflict.state,
    terminal: conflict.terminal,
    actions: conflict.actions.map((a) => (a.kind === "reduce" ? `reduce by ${showProduction(g.productions[a.production]!)}` : showAction(a))),
    items: table.automaton.states[conflict.state]!.map((item) => showItem(g, item)),
  };
}
