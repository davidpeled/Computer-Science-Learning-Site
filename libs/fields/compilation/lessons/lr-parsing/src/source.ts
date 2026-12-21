/** The code shown beside the players. timeline.test.ts runs this exact text and compares it with the field's parser. */
export const PARSER_SOURCE = `function parse(tokens: string[], t: SLRTable, g: Grammar): string[] {
  const input = [...tokens, "$"];
  const states = [0];
  const reductions: string[] = [];
  let i = 0;
  for (;;) {
    const s = states.at(-1)!;
    const act = t.action[s].get(input[i]);
    if (!act) throw new SyntaxError(input[i]); // an empty cell
    if (act.kind === "shift") {
      states.push(act.state); // push the state the token leads to
      i++;
    } else if (act.kind === "reduce") {
      const p = g.productions[act.production];
      states.length -= p.body.length; // pop one state per symbol of the body
      states.push(t.goto[states.at(-1)!].get(p.head)!);
      reductions.push(show(p));
    } else return reductions; // accept
  }
}`;
