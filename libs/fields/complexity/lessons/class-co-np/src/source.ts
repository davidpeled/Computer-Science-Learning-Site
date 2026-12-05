/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Is there NO way to 3-color the map? To answer yes, every attempt must fail.
function cannotColor(nodes: string[], roads: Map<string, string[]>,
                     colorOf = new Map<string, number>(), i = 0): boolean {
  if (i === nodes.length) return false;        // a full coloring: the answer is no
  for (let c = 0; c < 3; c++) {
    const free = roads.get(nodes[i])!.every((n) => colorOf.get(n) !== c);
    if (free) {
      colorOf.set(nodes[i], c);
      if (!cannotColor(nodes, roads, colorOf, i + 1)) return false;
      colorOf.delete(nodes[i]);
    }
  }
  return true;                                 // every color clashed: a dead end
}`;
