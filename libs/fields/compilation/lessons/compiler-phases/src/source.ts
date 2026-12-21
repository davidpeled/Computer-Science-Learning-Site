/** The code shown beside the player: the compiler as one function, one line per phase. */
export const COMPILE_SOURCE = `function compile(source: string): string[] {
  const tokens = lex(source, symbols);      // characters → tokens
  const tree = parse(tokens);               // tokens → syntax tree
  const typed = check(tree, symbols);       // + types and conversions
  const code = lower(typed);                // tree → three-address code
  const better = optimize(code);            // fewer, cheaper instructions
  return generate(better, symbols);         // → machine instructions
}`;
