/** The code shown beside the players. timeline.test.ts runs this exact text and compares it with the field's parser. */
export const PARSER_SOURCE = `function parse(tokens: string[], table: Table, g: Grammar): string[] {
  const input = [...tokens, "$"];
  const stack = ["$", g.start];
  const used: string[] = [];
  let i = 0;
  while (stack.at(-1) !== "$") {
    const X = stack.at(-1)!;
    const a = input[i];
    if (X === a) {
      stack.pop(); // match a terminal
      i++;
      continue;
    }
    if (!g.nonterminals.includes(X)) throw new SyntaxError(a);
    const p = table.get(X)?.get(a);
    if (!p) throw new SyntaxError(a); // an empty cell
    stack.pop();
    stack.push(...[...p.body].reverse()); // expand X → body
    used.push(show(p));
  }
  if (input[i] !== "$") throw new SyntaxError(input[i]);
  return used;
}`;
