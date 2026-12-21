import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  defineTrace,
  firstOfString,
  firstSets,
  followSets,
  isNonterminal,
  lineOf,
  LL_GRAMMAR,
  showProduction,
  showSet,
  traceCellKey,
  type Fixpoint,
  type Grammar,
  type SymbolSets,
  type TraceFrame,
  type TraceShape,
} from "@cs/compilation-shared";
import { FIRST_SOURCE, FOLLOW_SOURCE } from "./source";

export const GRAMMAR = LL_GRAMMAR;

const rowId = (symbol: string) => symbol.replace("'", "p");

/** The table: one row per nonterminal, a FIRST and a FOLLOW column. The grammar is listed beside it. */
export function setsShape(grammar: Grammar): TraceShape {
  return defineTrace({
    table: { label: "Sets", corner: "", columns: [{ id: "first", label: "FIRST" }, { id: "follow", label: "FOLLOW" }], rows: grammar.nonterminals.map((n) => ({ id: rowId(n), label: n })) },
    output: { label: "Grammar" },
  });
}

export const SHAPE = setsShape(GRAMMAR);

const FIRST_LINES = {
  start: lineOf(FIRST_SOURCE, "const first = new Map"),
  loop: lineOf(FIRST_SOURCE, "for (const { head, body }"),
  add: lineOf(FIRST_SOURCE, "first.get(head)!.add(t)"),
  terminal: lineOf(FIRST_SOURCE, "return out.add(X)"),
  through: lineOf(FIRST_SOURCE, 'if (t !== "ε") out.add(t)'),
  epsilon: lineOf(FIRST_SOURCE, 'return out.add("ε")'),
  again: lineOf(FIRST_SOURCE, "while (changed)"),
  done: lineOf(FIRST_SOURCE, "return first;"),
};
const FOLLOW_LINES = {
  start: lineOf(FOLLOW_SOURCE, 'follow.get(g.start)!.add("$")'),
  rest: lineOf(FOLLOW_SOURCE, "const add = [...rest]"),
  inherit: lineOf(FOLLOW_SOURCE, 'if (rest.has("ε")) add.push'),
  again: lineOf(FOLLOW_SOURCE, "while (changed)"),
  done: lineOf(FOLLOW_SOURCE, "return follow;"),
};

const braces = (grammar: Grammar, set: ReadonlySet<string> | undefined) => (set && set.size ? `{ ${showSet(grammar, set)} }` : "∅");

/** Why production `p` puts `added` into FIRST(head), in words. */
function firstReason(grammar: Grammar, first: SymbolSets, index: number, added: string[]): { text: string; line: number } {
  const p = grammar.productions[index]!;
  const list = added.join(", ");
  if (p.body.length === 0) return { text: `${showProduction(p)}: ${p.head} can be empty, so ε is in FIRST(${p.head}).`, line: FIRST_LINES.epsilon };
  const head = p.body[0]!;
  if (!isNonterminal(grammar, head)) return { text: `${showProduction(p)} starts with the terminal ${head}, so ${head} is in FIRST(${p.head}).`, line: FIRST_LINES.terminal };
  const vanish = p.body.filter((s) => isNonterminal(grammar, s) && first.get(s)!.has("ε"));
  const through = vanish.length && vanish[0] === head ? ` ${head} can vanish, so the symbols after it count too.` : "";
  return { text: `${showProduction(p)} starts with ${head}: what can start ${head} can start ${p.head}, so ${list} ${added.length === 1 ? "joins" : "join"} FIRST(${p.head}).${through}`, line: FIRST_LINES.through };
}

function followReason(grammar: Grammar, first: SymbolSets, index: number, symbol: string, added: string[]): { text: string; line: number } {
  const p = grammar.productions[index]!;
  const rest = p.body.slice(p.body.indexOf(symbol) + 1);
  const starts = firstOfString(grammar, first, rest);
  const fromRest = added.filter((t) => starts.has(t));
  const inherited = added.filter((t) => !starts.has(t));
  const parts: string[] = [];
  if (fromRest.length && !isNonterminal(grammar, rest[0]!)) parts.push(`the terminal ${rest[0]} comes right after ${symbol}`);
  else if (fromRest.length) parts.push(`${rest.join(" ")} comes after ${symbol}, and can start with ${fromRest.join(", ")}`);
  if (inherited.length)
    parts.push(
      `${rest.length === 0 ? `${symbol} is last` : `what comes after ${symbol} can vanish`}, so what follows ${p.head} follows ${symbol} too: ${inherited.join(", ")}`,
    );
  return { text: `In ${showProduction(p)}, ${parts.join("; and ")}.`, line: inherited.length ? FOLLOW_LINES.inherit : FOLLOW_LINES.rest };
}

const grammarLines = (grammar: Grammar) => grammar.productions.map(showProduction);

/**
 * Records one of the two fixpoints: FIRST, or FOLLOW given FIRST. One step per set that grows, naming the
 * production that made it grow; one step at the end of every round that changed something; one at the end, when
 * a whole round changed nothing.
 *
 * Marks: focus = the production being used; change = the cell that just grew; settled = every set, at the end;
 * dim = the column not being computed.
 */
export function recordSets(grammar: Grammar, which: "first" | "follow"): Timeline<TraceFrame> {
  const shape = setsShape(grammar);
  const first = firstSets(grammar);
  const run: Fixpoint = which === "first" ? first : followSets(grammar, first.sets);
  const rec = createRecorder<TraceFrame>();
  const other = which === "first" ? "follow" : "first";
  const live = new Map(grammar.nonterminals.map((n) => [n, new Set<string>(which === "follow" && n === grammar.start ? ["$"] : [])]));
  const values = () =>
    grammar.nonterminals.map((n) =>
      which === "first" ? [braces(grammar, live.get(n)), null] : [braces(grammar, first.sets.get(n)), braces(grammar, live.get(n))],
    );
  const frame = (patch: { cell?: string; production?: number; action?: TraceFrame["action"]; settled?: boolean }): TraceFrame => ({
    ...(patch.action && { action: patch.action }),
    table: {
      values: values(),
      columnMarks: { [which]: patch.settled ? "settled" : "accent", [other]: "dim" },
      ...(patch.cell && { cellMarks: { [patch.cell]: "change" } }),
      ...(patch.settled && { cellMarks: Object.fromEntries(grammar.nonterminals.map((n) => [traceCellKey(rowId(n), which), "settled" as VizMark])) }),
    },
    output: { lines: grammarLines(grammar), ...(patch.production !== undefined && { marks: { [patch.production]: "focus" } }) },
  });

  const L = which === "first" ? FIRST_LINES : FOLLOW_LINES;
  rec.step(
    frame({}),
    which === "first"
      ? `FIRST(A) is the set of terminals that can begin a string A derives, plus ε if A can derive nothing at all. Start with every set empty and go over the productions again and again until nothing changes.`
      : `FOLLOW(A) is the set of terminals that can come right after A in some sentence. $, the end of the input, follows the start symbol ${grammar.start}. Then go over every production, looking at what comes after each nonterminal.`,
    L.start,
  );

  run.rounds.forEach((changes, round) => {
    for (const change of changes) {
      for (const t of change.added) live.get(change.symbol)!.add(t);
      const reason = which === "first" ? firstReason(grammar, first.snapshots[round]!, change.production, change.added) : followReason(grammar, first.sets, change.production, change.symbol, change.added);
      rec.step(
        frame({ cell: traceCellKey(rowId(change.symbol), which), production: change.production, action: { text: `add ${change.added.join(", ")} to ${which.toUpperCase()}(${change.symbol})`, mark: "change" } }),
        `${round === 0 || changes[0] !== change ? "" : `Round ${round + 1}. `}${reason.text}`,
        reason.line,
      );
    }
    if (changes.length > 0) {
      rec.step(
        frame({ action: { text: `round ${round + 1}: ${changes.length} ${changes.length === 1 ? "change" : "changes"}` } }),
        `Round ${round + 1} grew ${changes.length === 1 ? "one set" : `${changes.length} sets`}. A set that grew can make another one grow, so go over the productions once more.`,
        L.again,
      );
    }
  });

  const rounds = run.rounds.length;
  rec.step(
    { ...frame({ settled: true }), verdict: { holds: true, text: `${which.toUpperCase()} is complete after ${rounds} rounds` } },
    `Round ${rounds} changed nothing, so nothing ever will: the sets are complete. Sets only grow and there are finitely many terminals, which is why the loop always ends.`,
    L.done,
  );
  return rec.done();
}
