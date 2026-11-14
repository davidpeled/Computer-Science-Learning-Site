/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `function dijkstra(graph: Graph, start: string) {
  const dist = new Map(graph.nodes.map((n) => [n, Infinity]));
  const done = new Set<string>();
  dist.set(start, 0);

  while (done.size < graph.nodes.length) {
    const current = closestUnfinished(dist, done);
    done.add(current);

    for (const [next, cost] of graph.roadsFrom(current)) {
      const through = dist.get(current)! + cost;
      if (through < dist.get(next)!) {
        dist.set(next, through);
      }
    }
  }
  return dist;
}`;
