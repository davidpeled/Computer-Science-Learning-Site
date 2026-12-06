/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Regular expressions with squaring: e² means "e, twice in a row".
// Writing it out in full, the way a naive checker would, doubles at every square.
function expand(e: Expr): string {
  if (e.kind === "char") return e.char;
  if (e.kind === "concat") return e.parts.map(expand).join("");
  const inner = expand(e.inner);   // e.kind === "square"
  return inner + inner;            // twice the memory of the inner part
}`;
