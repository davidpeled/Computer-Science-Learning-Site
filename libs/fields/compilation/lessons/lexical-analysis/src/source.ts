/** The code shown beside the player. timeline.test.ts runs this exact text and compares it with the lesson's lexer. */
export const LEXER_SOURCE = `function nextToken(src: string, start: number): Token {
  let state = 0, i = start;
  let last: { state: number; end: number } | null = null;
  while (i < src.length) {
    const next = MOVE[state][classOf(src[i])];
    if (next === undefined) break; // the token cannot grow
    state = next;
    i++;
    if (state in ACCEPTS) last = { state, end: i };
  }
  if (!last) throw new LexError(start);
  const lexeme = src.slice(start, last.end);
  const kind = ACCEPTS[last.state];
  if (kind === "id" && KEYWORDS.has(lexeme)) return { kind: lexeme, lexeme, end: last.end };
  return { kind, lexeme, end: last.end };
}`;
