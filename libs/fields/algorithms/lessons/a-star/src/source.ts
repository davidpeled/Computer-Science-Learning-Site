/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `function aStar(graph: Graph, start: string, goal: string, h: (n: string) => number) {
  const g = new Map([[start, 0]]);
  const open = [start];

  while (open.length > 0) {
    const current = lowestF(open, g, h);
    if (current === goal) return g.get(goal);
    open.splice(open.indexOf(current), 1);

    for (const [next, cost] of graph.roadsFrom(current)) {
      const through = g.get(current)! + cost;
      if (through < (g.get(next) ?? Infinity)) {
        g.set(next, through);
        open.push(next);
      }
    }
  }
  return undefined;
}`;
