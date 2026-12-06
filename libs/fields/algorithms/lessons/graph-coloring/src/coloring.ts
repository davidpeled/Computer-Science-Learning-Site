/**
 * A runnable twin of the code the lesson shows (source.ts), so a test can check what the animation claims.
 * The only addition is `onPick`, an optional hook the animation uses to see each choice as it is made.
 */
export const COLORS = ["Mon", "Tue", "Wed", "Thu", "Fri"] as const;

export interface Graph {
  nodes: string[];
  degree(node: string): number;
  neighbors(node: string): string[];
}

export interface Pick {
  node: string;
  /** The neighbors that already had a color when this node was reached, with that color. */
  blockers: { node: string; color: string }[];
  color: string;
}

/** Greedy coloring, largest degree first (Welsh-Powell). Returns each node's color. */
export function colorGraph(graph: Graph, onPick?: (pick: Pick) => void, colors: readonly string[] = COLORS): Map<string, string> {
  const order = [...graph.nodes].sort((a, b) => graph.degree(b) - graph.degree(a));
  const color = new Map<string, string>();

  for (const node of order) {
    const taken = new Set(graph.neighbors(node).map((n) => color.get(n)));
    const free = colors.find((c) => !taken.has(c));
    if (free === undefined) throw new Error(`Ran out of colors at ${node}.`);
    color.set(node, free);
    onPick?.({
      node,
      blockers: graph.neighbors(node).flatMap((n) => (color.has(n) ? [{ node: n, color: color.get(n)! }] : [])),
      color: free,
    });
  }
  return color;
}

/** First-fit coloring in exactly the given order: the same rule without the degree sort, to show that order matters. */
export function colorInOrder(graph: Graph, order: string[], colors: readonly string[] = COLORS): Map<string, string> {
  const color = new Map<string, string>();
  for (const node of order) {
    const taken = new Set(graph.neighbors(node).map((n) => color.get(n)));
    color.set(node, colors.find((c) => !taken.has(c))!);
  }
  return color;
}

/** A graph from a list of edges, nodes in the order given. */
export function graphOf(nodes: string[], edges: [string, string][]): Graph {
  const neighbors = (node: string) => edges.flatMap(([a, b]) => (a === node ? [b] : b === node ? [a] : []));
  return { nodes, neighbors, degree: (node) => neighbors(node).length };
}
