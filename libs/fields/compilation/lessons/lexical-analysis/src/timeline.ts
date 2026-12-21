import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTrace, lineOf, traceCellKey, type TraceFrame, type TraceGroup, type TraceShape } from "@cs/compilation-shared";
import { ACCEPTS, CLASSES, classOf, KEYWORDS, LexError, MOVE, nextToken, STATE_NAMES, type Move, type Token } from "./lexer";
import { LEXER_SOURCE } from "./source";

/** The lesson's input: a keyword, a name that starts like one, a two-character operator and a number. */
export const EXAMPLE = "if ifx>=10";

const line = (needle: string) => lineOf(LEXER_SOURCE, needle);
export const LINES = {
  start: line("let state = 0"),
  move: line("const next = MOVE"),
  stuck: line("if (next === undefined) break"),
  accept: line("if (state in ACCEPTS)"),
  error: line("throw new LexError"),
  keyword: line("KEYWORDS.has(lexeme)"),
  token: line("return { kind, lexeme, end"),
} as const;

const COLUMN_LABEL: Record<string, string> = { space: "␣" };
const columnId = (cls: string) => ({ "<": "lt", ">": "gt", "=": "eq" })[cls] ?? cls;

/** The transition table as the trace draws it: one row per state, one column per class of character. */
export const SHAPE: TraceShape = defineTrace({
  input: { label: "Characters" },
  table: {
    label: "Transition table",
    corner: "State",
    columns: CLASSES.map((cls) => ({ id: columnId(cls), label: COLUMN_LABEL[cls] ?? cls })),
    rows: STATE_NAMES.map((name, state) => ({ id: `s${state}`, label: `${state} ${name}` })),
  },
  output: { label: "Tokens" },
});

const TABLE = MOVE.map((row) => CLASSES.map((cls) => (row[cls] === undefined ? "–" : String(row[cls]))));

/** A token as the parser receives it: its kind, and the lexeme when the kind alone does not say it. */
export function showToken(token: Token): string {
  if (token.kind === "id" || token.kind === "num" || token.kind === "relop") return `${token.kind.padEnd(6)}${token.lexeme}`;
  return token.kind === "assign" ? "assign" : token.kind;
}

const shown = (c: string) => (c === " " ? "a space" : c);
const accepting = (state: number) => state in ACCEPTS;

/**
 * Runs the lexer over `text` and records it: one step per move of the DFA (the table cell it reads), one step
 * each time a token ends (the longest match), and spaces skipped. An input with a character no token starts with
 * ends on the error.
 *
 * Marks: focus = the character and the table cell being read, and the state the DFA is in; change = the token just
 * found (its bracket and its line); settled = the tokens and characters done, at the end; dim = characters already
 * read, and skipped spaces.
 */
export function recordLexing(text: string): Timeline<TraceFrame> {
  const cells = [...text];
  const rec = createRecorder<TraceFrame>();
  const groups: TraceGroup[] = [];
  const lines: string[] = [];
  let done = 0;
  const dimRead = (upTo: number) => Object.fromEntries(Array.from({ length: upTo }, (_, i) => [i, "dim" as VizMark]));
  const frame = (patch: { head: number; marks?: Record<number, VizMark>; cell?: string; line?: number; action?: TraceFrame["action"] }): TraceFrame => ({
    ...(patch.action && { action: patch.action }),
    input: { cells, head: patch.head, marks: { ...dimRead(done), ...patch.marks }, groups: groups.map((g) => ({ ...g })) },
    table: {
      values: TABLE.map((row) => [...row]),
      ...(patch.cell && { cellMarks: { [patch.cell]: "focus" } }),
    },
    output: { lines: [...lines], ...(patch.line !== undefined && { marks: { [patch.line]: "change" } }) },
  });

  rec.step(
    frame({ head: 0 }),
    `The lexer reads "${text}" from the left. For each token it starts the DFA in state 0 and follows the table one character at a time, for as long as there is a move.`,
    LINES.start,
  );

  let at = 0;
  while (at < cells.length) {
    const start = at;
    const moves: Move[] = [];
    let token: Token;
    try {
      token = nextToken(text, start, (move) => moves.push(move));
    } catch (error) {
      if (!(error instanceof LexError)) throw error;
      rec.step(
        { ...frame({ head: start, marks: { [start]: "change" }, action: { text: `error at ${shown(error.char)}`, mark: "change" } }), verdict: { holds: false, text: `Lexical error: no token starts with ${shown(error.char)}` } },
        `No token can start with ${shown(error.char)}: state 0 has no move on it, and nothing has been accepted. The lexer reports an error at position ${start + 1}.`,
        LINES.error,
      );
      return rec.done();
    }
    for (const [k, move] of moves.entries()) {
      const cls = classOf(move.char);
      const cell = cls ? traceCellKey(`s${move.from}`, columnId(cls)) : undefined;
      const read = { ...Object.fromEntries(Array.from({ length: move.at - start }, (_, i) => [start + i, "focus" as VizMark])), [move.at]: "focus" as VizMark };
      if (move.to !== undefined) {
        const first = k === 0;
        const kind = ACCEPTS[move.to];
        const caption = first
          ? `${shown(move.char)} is a ${cls}: from state 0 the table says go to state ${move.to}, which accepts ${kind}. A token has started.`
          : `${shown(move.char)} is a ${cls}: state ${move.from} moves to ${move.to}${accepting(move.to) ? `, still accepting ${kind}` : ""}. The lexeme is now ${text.slice(start, move.at + 1)}.`;
        rec.step(frame({ head: move.at, marks: read, cell, action: { text: `state ${move.from} → ${move.to} on ${move.char === " " ? "␣" : move.char}`, mark: "focus" } }), caption, LINES.move);
      } else {
        rec.step(
          frame({ head: move.at, marks: { ...read, [move.at]: "change" }, cell, action: { text: `no move on ${move.char === " " ? "␣" : move.char}`, mark: "focus" } }),
          `${shown(move.char)} has no move from state ${move.from} ("${STATE_NAMES[move.from]}"), so the token cannot grow. It ends where the DFA last accepted, after ${token.kind === "ws" ? "the space" : token.lexeme}.`,
          LINES.stuck,
        );
      }
    }
    done = token.end;
    const ws = token.kind === "ws";
    groups.push({ from: token.start, to: token.end - 1, label: ws ? "ws" : token.kind, mark: ws ? "dim" : "change" });
    if (!ws) lines.push(showToken(token));
    const keyword = KEYWORDS.has(token.lexeme) && token.kind === token.lexeme;
    const why = ws
      ? "Spaces only separate tokens: the lexer drops them, and the parser never sees them."
      : keyword
        ? `${token.lexeme} matched as a name, but it is in the keyword table, so its token is the keyword ${token.lexeme}.`
        : token.kind === "id"
          ? `${token.lexeme} is a name.${[...KEYWORDS].some((word) => token.lexeme.startsWith(word) && token.lexeme !== word) ? ` It starts with a keyword, and still is one name: the longest match wins over the keyword.` : ""}`
          : token.kind === "relop" && token.lexeme.length === 2
            ? `${token.lexeme} is one comparison, not ${token.lexeme[0]} followed by =: the longest match wins.`
            : `${token.lexeme} is a ${token.kind === "num" ? "number" : token.kind === "relop" ? "comparison" : "token"}.`;
    rec.step(
      frame({ head: token.end, line: ws ? undefined : lines.length - 1, action: { text: ws ? "skip the spaces" : `emit ${showToken(token).replace(/\s+/, " ")}`, mark: "change" } }),
      why,
      keyword ? LINES.keyword : LINES.token,
    );
    groups.at(-1)!.mark = ws ? "dim" : "settled";
    at = token.end;
  }

  rec.step(
    {
      ...frame({ head: cells.length }),
      output: { lines: [...lines], marks: Object.fromEntries(lines.map((_, i) => [i, "settled" as VizMark])) },
      verdict: { holds: true, text: `${lines.length} ${lines.length === 1 ? "token" : "tokens"} from ${cells.length} characters` },
    },
    `${cells.length} characters became ${lines.length} tokens. From here on the compiler works with tokens only.`,
  );
  return rec.done();
}
