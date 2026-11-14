/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `function breadthFirstSearch(graph: Graph, start: string) {
  const level = new Map([[start, 0]]);
  const queue = [start];

  while (queue.length > 0) {
    const current = queue.shift()!;

    for (const next of graph.neighbors(current)) {
      if (!level.has(next)) {
        level.set(next, level.get(current)! + 1);
        queue.push(next);
      }
    }
  }
  return level;
}`;
