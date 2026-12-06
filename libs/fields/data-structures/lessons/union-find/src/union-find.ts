/** A runnable twin of the code the lesson shows, so a test can check what the animations claim. */
export class UnionFind {
  readonly parent = new Map<string, string>();
  readonly size = new Map<string, number>();

  add(x: string): void {
    this.parent.set(x, x);
    this.size.set(x, 1);
  }

  find(x: string): string {
    let root = x;
    while (this.parent.get(root) !== root) root = this.parent.get(root)!;
    while (x !== root) {
      const next = this.parent.get(x)!;
      this.parent.set(x, root);
      x = next;
    }
    return root;
  }

  union(a: string, b: string): boolean {
    let ra = this.find(a);
    let rb = this.find(b);
    if (ra === rb) return false;
    if (this.size.get(ra)! < this.size.get(rb)!) [ra, rb] = [rb, ra];
    this.parent.set(rb, ra);
    this.size.set(ra, this.size.get(ra)! + this.size.get(rb)!);
    return true;
  }
}

export interface Edge {
  from: string;
  to: string;
  weight: number;
}

export function kruskal(nodes: string[], edges: Edge[]): Edge[] {
  const groups = new UnionFind();
  for (const node of nodes) groups.add(node);
  const tree: Edge[] = [];
  const cheapestFirst = [...edges].sort((x, y) => x.weight - y.weight);
  for (const edge of cheapestFirst) {
    if (groups.union(edge.from, edge.to)) tree.push(edge);
    if (tree.length === nodes.length - 1) break;
  }
  return tree;
}

/** The calls the forest animation makes, in order. */
export const FOREST_ITEMS = ["a", "b", "c", "d", "e", "f"];
export const FOREST_UNIONS: [string, string][] = [
  ["a", "b"],
  ["c", "d"],
  ["e", "f"],
  ["b", "d"],
  ["f", "d"],
  ["b", "f"],
];
