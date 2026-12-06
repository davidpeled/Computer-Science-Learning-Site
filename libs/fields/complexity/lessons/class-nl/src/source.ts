/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Nondeterministic: guess() picks one of the choices. The answer is yes
// if SOME series of guesses reaches t. Memory: one node and one counter.
function reach(roads: Map<string, string[]>, s: string, t: string, n: number): boolean {
  let node = s;
  for (let steps = 0; steps < n; steps++) {
    if (node === t) return true;
    const out = roads.get(node)!;
    if (out.length === 0) return false;     // dead end: this series of guesses fails
    node = guess(out);
  }
  return node === t;
}`;
