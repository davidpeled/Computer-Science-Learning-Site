/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// The checker: is this proposed coloring a proper 3-coloring?
function isProperColoring(roads: [string, string][], colorOf: Map<string, Color>): boolean {
  for (const [a, b] of roads) {
    if (colorOf.get(a) === colorOf.get(b)) {
      return false;                  // two neighbors share a color
    }
  }
  return true;                       // one pass over the roads: O(E)
}`;
