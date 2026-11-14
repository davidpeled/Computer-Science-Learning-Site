import type { VizMark } from "@cs/visualization";

/**
 * The frame type for weighted graphs (undirected). The *shape* never changes during a lesson, so it
 * is given to the renderer once; a step only says what is marked, which small notes to show and
 * which nodes are finished.
 */
export interface GraphNode {
  id: string;
  /** Short text drawn in the node, such as "A". */
  label: string;
  /** Where the node sits, in percent of the stage. */
  x: number;
  y: number;
}

export interface GraphEdge {
  from: string;
  to: string;
  /** The cost of the road. Leave it out for an unweighted graph: no number is drawn. */
  weight?: number;
}

export interface GraphShape {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface GraphFrame {
  marks: Record<string, VizMark>;
  /** Marks per edge, keyed by `edgeKey(from, to)`. */
  edgeMarks: Record<string, VizMark>;
  /** A few characters under a node, such as its best known distance. */
  badges: Record<string, string>;
  /** Node ids in the order they were finished. Drawn as a strip of chips under the graph. */
  visited: string[];
}

export function graphFrame(init: Partial<GraphFrame> = {}): GraphFrame {
  return { marks: {}, edgeMarks: {}, badges: {}, visited: [], ...init };
}

/** The key of an edge in `edgeMarks`, exactly as the shape lists it. */
export function edgeKey(from: string, to: string): string {
  return `${from}-${to}`;
}

export function defineGraph(nodes: GraphNode[], edges: GraphEdge[]): GraphShape {
  const ids = new Set(nodes.map((node) => node.id));
  if (ids.size !== nodes.length) throw new Error("Duplicate graph node id.");
  for (const edge of edges) {
    if (!ids.has(edge.from) || !ids.has(edge.to)) throw new Error(`Edge ${edge.from}-${edge.to} names an unknown node.`);
  }
  return { nodes, edges };
}

/** The edge between two nodes in either direction, or undefined. */
export function edgeBetween(shape: GraphShape, a: string, b: string): GraphEdge | undefined {
  return shape.edges.find((edge) => (edge.from === a && edge.to === b) || (edge.from === b && edge.to === a));
}

/** Neighbors of a node with the weight of the edge to each, in the order the edges are listed. Weighted graphs only. */
export function neighborsOf(shape: GraphShape, id: string): { id: string; weight: number }[] {
  return shape.edges.flatMap((edge) => {
    if (edge.weight === undefined) throw new Error(`Edge ${edge.from}-${edge.to} has no weight: use adjacentTo for an unweighted graph.`);
    return edge.from === id ? [{ id: edge.to, weight: edge.weight }] : edge.to === id ? [{ id: edge.from, weight: edge.weight }] : [];
  });
}

/** Ids of the nodes next to a node, in the order the edges are listed. Works with or without weights. */
export function adjacentTo(shape: GraphShape, id: string): string[] {
  return shape.edges.flatMap((edge) => (edge.from === id ? [edge.to] : edge.to === id ? [edge.from] : []));
}

/** A sentence for screen readers: the nodes and every road (with its cost, if it has one). */
export function describeGraph(shape: GraphShape): string {
  const label = (id: string) => shape.nodes.find((node) => node.id === id)!.label;
  const roads = shape.edges.map((edge) =>
    edge.weight === undefined ? `${label(edge.from)} to ${label(edge.to)}` : `${label(edge.from)} to ${label(edge.to)} costs ${edge.weight}`,
  );
  return `A graph with ${shape.nodes.length} nodes. ${roads.join(", ")}.`;
}
