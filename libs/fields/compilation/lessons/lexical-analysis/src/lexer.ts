/**
 * The lexer of this lesson: one DFA for every token of a tiny language (names, numbers, comparisons, =, spaces),
 * written as a transition table, and the longest-match loop that runs it. Keywords are names looked up after
 * the fact, as real lexers do.
 */

/** The classes of characters the table has a column for. */
export const CLASSES = ["letter", "digit", "<", ">", "=", "space"] as const;
export type CharClass = (typeof CLASSES)[number];

export function classOf(c: string): CharClass | undefined {
  if (/[A-Za-z_]/.test(c)) return "letter";
  if (/[0-9]/.test(c)) return "digit";
  if (c === " ") return "space";
  return c === "<" || c === ">" || c === "=" ? c : undefined;
}

/** MOVE[state][class] is the next state; a missing entry means the token cannot grow. */
export const MOVE: Partial<Record<CharClass, number>>[] = [
  /* 0 start  */ { letter: 1, digit: 2, "<": 3, ">": 3, "=": 5, space: 6 },
  /* 1 name   */ { letter: 1, digit: 1 },
  /* 2 number */ { digit: 2 },
  /* 3 < or > */ { "=": 4 },
  /* 4 <= >=  */ {},
  /* 5 =      */ {},
  /* 6 spaces */ { space: 6 },
];

/** The token each accepting state recognizes. State 0 accepts nothing. */
export const ACCEPTS: Record<number, string> = { 1: "id", 2: "num", 3: "relop", 4: "relop", 5: "assign", 6: "ws" };

export const STATE_NAMES = ["start", "name", "number", "< or >", "<= or >=", "=", "spaces"] as const;

export const KEYWORDS = new Set(["if", "then", "else", "while"]);

export interface Token {
  kind: string;
  lexeme: string;
  /** Where the token starts and ends (exclusive) in the text. */
  start: number;
  end: number;
}

/** One move of the DFA, as the lesson records it. */
export interface Move {
  at: number;
  char: string;
  from: number;
  to: number | undefined;
}

export class LexError extends Error {
  constructor(readonly at: number, readonly char: string) {
    super(`No token starts with "${char}" (position ${at + 1}).`);
  }
}

/** Reads the longest token at `start`, and reports every move it made. */
export function nextToken(src: string, start: number, onMove: (move: Move) => void = () => {}): Token {
  let state = 0;
  let i = start;
  let last: { state: number; end: number } | null = null;
  while (i < src.length) {
    const cls = classOf(src[i]!);
    const next = cls === undefined ? undefined : MOVE[state]![cls];
    onMove({ at: i, char: src[i]!, from: state, to: next });
    if (next === undefined) break;
    state = next;
    i++;
    if (state in ACCEPTS) last = { state, end: i };
  }
  if (!last) throw new LexError(start, src[start]!);
  const lexeme = src.slice(start, last.end);
  const kind = ACCEPTS[last.state]!;
  return { kind: kind === "id" && KEYWORDS.has(lexeme) ? lexeme : kind, lexeme, start, end: last.end };
}

/** Every token of the text, spaces included (the parser skips ws). */
export function tokens(src: string): Token[] {
  const out: Token[] = [];
  for (let at = 0; at < src.length; ) {
    const token = nextToken(src, at);
    out.push(token);
    at = token.end;
  }
  return out;
}
