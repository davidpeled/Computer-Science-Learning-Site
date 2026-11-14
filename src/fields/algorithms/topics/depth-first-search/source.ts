/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `function depthFirstSearch(graph: Graph, current: string, seen = new Set<string>()) {
  seen.add(current);

  for (const next of graph.neighbors(current)) {
    if (!seen.has(next)) {
      depthFirstSearch(graph, next, seen);
    }
  }
  return seen;
}`;
