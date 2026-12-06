/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Is every bracket closed, in order? The text is read-only input;
// the only scratch memory is two whole numbers.
function balanced(text: string): boolean {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    depth += text[i] === "(" ? 1 : -1;
    if (depth < 0) return false;       // a ")" with nothing open
  }
  return depth === 0;
}`;
