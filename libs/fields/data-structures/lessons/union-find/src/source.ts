/** The code shown beside the visualizations. `timeline.ts` points into it (see timeline.test.ts). */
export const SOURCE = `class UnionFind {
  private parent = new Map<string, string>();
  private size = new Map<string, number>();

  add(x: string): void {
    this.parent.set(x, x); // a new item is a group of one
    this.size.set(x, 1);
  }

  find(x: string): string {
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    while (x !== root) {
      const next = this.parent.get(x)!;
      this.parent.set(x, root); // path compression
      x = next;
    }
    return root;
  }

  union(a: string, b: string): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false; // already one group
    if (this.size.get(ra)! < this.size.get(rb)!) [ra, rb] = [rb, ra];
    this.parent.set(rb, ra); // smaller group under the bigger root
    this.size.set(ra, this.size.get(ra)! + this.size.get(rb)!);
    return true;
  }
}`;

/** Kruskal's algorithm, the classic use of union-find. */
export const KRUSKAL_SOURCE = `function kruskal(nodes: string[], edges: Edge[]): Edge[] {
  const groups = new UnionFind();
  for (const node of nodes) groups.add(node);
  const tree: Edge[] = [];
  const cheapestFirst = [...edges].sort((x, y) => x.weight - y.weight);
  for (const edge of cheapestFirst) {
    if (groups.union(edge.from, edge.to)) tree.push(edge);
    // union returned false: both ends were already connected,
    // so this edge would close a loop. Skip it.
    if (tree.length === nodes.length - 1) break;
  }
  return tree;
}`;
