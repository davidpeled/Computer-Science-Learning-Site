/** The code shown beside the visualization. `timeline.ts` finds its lines by text, and `coloring.ts` is its runnable twin. */
export const SOURCE = `const COLORS = ["Mon", "Tue", "Wed", "Thu", "Fri"]; // exam days

function colorGraph(graph: Graph): Map<string, string> {
  // Welsh-Powell: the most crowded nodes go first
  const order = [...graph.nodes].sort((a, b) => graph.degree(b) - graph.degree(a));
  const color = new Map<string, string>();

  for (const node of order) {
    const taken = new Set(graph.neighbors(node).map((n) => color.get(n)));
    const free = COLORS.find((c) => !taken.has(c))!;
    color.set(node, free); // greedy: never changed again
  }
  return color;
}`;
