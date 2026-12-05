/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Can the nodes get two colors so that no road joins two of the same color?
function twoColorable(roads: Map<string, string[]>, start: string): boolean {
  const color = new Map([[start, 0]]);
  const queue = [start];
  while (queue.length > 0) {
    const node = queue.shift()!;
    for (const next of roads.get(node)!) {
      if (!color.has(next)) {
        color.set(next, 1 - color.get(node)!);   // the other color
        queue.push(next);
      } else if (color.get(next) === color.get(node)) {
        return false;                            // a road between two of one color
      }
    }
  }
  return true;
}`;
