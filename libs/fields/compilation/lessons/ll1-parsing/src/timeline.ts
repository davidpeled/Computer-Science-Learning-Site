import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  defineTrace,
  END,
  firstSets,
  followSets,
  isNonterminal,
  lineOf,
  ll1Parse,
  ll1Table,
  LL_GRAMMAR,
  readInput,
  showProduction,
  TERMINAL_ORDER,
  traceCellKey,
  type LL1Table,
  type TraceFrame,
  type TraceShape,
} from "@cs/compilation-shared";
import { PARSER_SOURCE } from "./source";

export const GRAMMAR = LL_GRAMMAR;
const first = firstSets(GRAMMAR).sets;
export const TABLE: LL1Table = ll1Table(GRAMMAR, first, followSets(GRAMMAR, first).sets);

/** The textbook's example input (figure 4.21), and one with a syntax error. */
export const EXAMPLE = ["id", "+", "id", "*", "id"];
export const BROKEN = ["id", "+", "*", "id"];

const id = (symbol: string) => ({ "+": "plus", "*": "times", "(": "open", ")": "close", $: "end" })[symbol] ?? symbol.replaceAll("'", "p");

export const SHAPE: TraceShape = defineTrace({
  stack: { label: "Stack" },
  input: { label: "Input" },
  table: {
    label: "LL(1) table",
    columns: TERMINAL_ORDER.map((t) => ({ id: id(t), label: t })),
    rows: GRAMMAR.nonterminals.map((n) => ({ id: id(n), label: n })),
  },
  output: { label: "Productions used" },
});

/** The table's cells as text: the production, or nothing for an error entry. */
export const TABLE_VALUES = GRAMMAR.nonterminals.map((n) =>
  TERMINAL_ORDER.map((t) => {
    const cell = TABLE.get(n)!.get(t);
    return cell ? cell.map((index) => showProduction(GRAMMAR.productions[index]!)).join(" / ") : "";
  }),
);

const line = (needle: string) => lineOf(PARSER_SOURCE, needle);
export const LINES = {
  start: line('const stack = ["$", g.start]'),
  match: line("stack.pop(); // match"),
  lookup: line("const p = table.get(X)"),
  empty: line("if (!p) throw"),
  expand: line("stack.push(...[...p.body].reverse())"),
  mismatch: line("if (!g.nonterminals.includes(X))"),
  accept: line("return used;"),
} as const;

/**
 * Runs the predictive parser on `tokens` and records one step per move, showing the stack and input *before*
 * the move and the move as the action, as the textbook's trace does (figure 4.21).
 *
 * Marks: focus = the top of the stack, the next token and the table cell consulted; change = the symbols just
 * pushed and the production just used; settled = everything, when the input is accepted; dim = input already read.
 */
export function recordLL1(tokens: string[]): Timeline<TraceFrame> {
  const input = [...tokens, END];
  const steps = ll1Parse(GRAMMAR, TABLE, tokens);
  const rec = createRecorder<TraceFrame>();
  const used: string[] = [];
  let pushed = 0;
  steps.forEach((step, k) => {
    const top = step.stack.at(-1)!;
    const next = input[step.read]!;
    const stackMarks: Partial<Record<number, VizMark>> = {};
    for (let i = step.stack.length - pushed; i < step.stack.length; i++) stackMarks[i] = "change";
    stackMarks[step.stack.length - 1] = "focus";
    const base = (patch: { action?: TraceFrame["action"]; cell?: string; cellMark?: VizMark; verdict?: TraceFrame["verdict"] }): TraceFrame => {
      const read = readInput(input, step.read);
      for (let i = 0; i < step.read; i++) read.marks![i] = "dim";
      return {
        ...(patch.action && { action: patch.action }),
        stack: { cells: step.stack.map((text) => ({ text })), marks: stackMarks },
        input: { ...read, marks: { ...read.marks, [step.read]: "focus" } },
        table: { values: TABLE_VALUES.map((row) => [...row]), ...(patch.cell && { cellMarks: { [patch.cell]: patch.cellMark ?? "focus" } }) },
        output: { lines: [...used] },
        ...(patch.verdict && { verdict: patch.verdict }),
      };
    };
    const intro = k === 0 ? `The stack starts with $ under the start symbol ${GRAMMAR.start}, and the input ends with $. ` : "";
    if (step.kind === "expand") {
      const p = GRAMMAR.productions[step.production!]!;
      const cell = traceCellKey(id(top), id(next));
      used.push(showProduction(p));
      rec.step(
        { ...base({ cell, action: { text: `expand ${showProduction(p)}`, mark: "change" } }), output: { lines: [...used], marks: { [used.length - 1]: "change" } } },
        `${intro}${top} is on top and the next token is ${next}: the table says ${showProduction(p)}. Pop ${top} and push ${p.body.length ? `${[...p.body].reverse().join(", ")} (reversed, so ${p.body[0]} ends on top)` : "nothing: it derives the empty string"}.`,
        LINES.expand,
      );
      pushed = p.body.length;
    } else if (step.kind === "match") {
      rec.step(base({ action: { text: `match ${top}`, mark: "settled" } }), `${intro}The terminal ${top} on top matches the next token: pop it and move past it in the input.`, LINES.match);
      pushed = 0;
    } else if (step.kind === "accept") {
      const all = Object.fromEntries(input.map((_, i) => [i, "settled" as VizMark]));
      rec.step(
        { ...base({ verdict: { holds: true, text: `Accepted: ${tokens.length} tokens, ${used.length} expansions` } }), input: { cells: input, head: input.length - 1, marks: all }, output: { lines: [...used], marks: Object.fromEntries(used.map((_, i) => [i, "settled" as VizMark])) } },
        `Only $ is left on the stack and $ is next in the input: the input is a sentence of the grammar. The productions used, in order, are a leftmost derivation of it.`,
        LINES.accept,
      );
    } else {
      const terminal = !isNonterminal(GRAMMAR, top);
      rec.step(
        base({
          cell: terminal ? undefined : traceCellKey(id(top), id(next)),
          cellMark: "change",
          action: { text: `error on ${next}`, mark: "change" },
          verdict: { holds: false, text: `Syntax error at token ${step.read + 1}, ${next}` },
        }),
        terminal
          ? `The terminal ${top} on top does not match the next token ${next}: a syntax error.`
          : `${top} is on top and the next token is ${next}, but that cell of the table is empty: no production of ${top} can start with ${next}. The parser stops at the first token that cannot be part of a sentence.`,
        terminal ? LINES.mismatch : LINES.empty,
      );
    }
  });
  return rec.done();
}
