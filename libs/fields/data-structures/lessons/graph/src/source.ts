/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `class Graph {
  // each node's neighbors: an adjacency list
  private neighbors = new Map<string, Set<string>>();

  addNode(id: string) {
    if (!this.neighbors.has(id)) this.neighbors.set(id, new Set());
  }

  addEdge(a: string, b: string) {
    this.addNode(a);
    this.addNode(b);
    this.neighbors.get(a)!.add(b); // undirected: the link goes
    this.neighbors.get(b)!.add(a); // into both lists
  }

  neighborsOf(id: string): string[] {
    return [...(this.neighbors.get(id) ?? [])];
  }

  hasEdge(a: string, b: string): boolean {
    return this.neighbors.get(a)?.has(b) ?? false;
  }
}`;
