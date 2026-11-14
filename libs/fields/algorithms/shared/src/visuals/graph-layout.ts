/**
 * Pure layout for the weighted graph renderer. Single source of truth, like the tree layout:
 *
 *  - the site's GraphView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same graph.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords). Every top-level name
 * is prefixed (GRAPH_, graph) because the kit inlines all geometry files into one scope.
 *
 * The author places each node (x and y in percent of the stage), because a graph has no natural
 * layout the way a tree does. Edges run from center to center; nodes are drawn over their ends.
 */

export interface GraphLayoutNode {
  id: string;
  /** Percent of the stage width and height. */
  x: number;
  y: number;
}

export interface GraphLayoutEdge {
  from: string;
  to: string;
}

export interface GraphLayoutLine {
  id: string;
  from: string;
  to: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Midpoint, where the weight is drawn. */
  mx: number;
  my: number;
}

export interface GraphLayout {
  /** CSS aspect-ratio of the stage. */
  ratio: string;
  /** Node size in percent of the stage's width and height (a circle on screen). */
  nodeW: number;
  nodeH: number;
  edges: GraphLayoutLine[];
}

/** Limits that keep a graph readable. They are enforced by the kit's validator. */
export const GRAPH_LABEL_MAX = 3;
export const GRAPH_MAX_NODES = 8;
export const GRAPH_MAX_EDGES = 14;
/** Where a node may sit, in percent of the stage, so it never touches the edge of it. */
export const GRAPH_X_MIN = 8;
export const GRAPH_X_MAX = 92;
export const GRAPH_Y_MIN = 12;
export const GRAPH_Y_MAX = 88;

const GRAPH_STAGE_W = 100;
const GRAPH_STAGE_H = 56;
const GRAPH_NODE_SIZE = 9; // in stage-width units

/** The id of an edge, which is also the key of its mark in a step: "a-b" for an edge from a to b. */
export function graphEdgeId(from: string, to: string): string {
  return from + "-" + to;
}

export function graphLayout(nodes: GraphLayoutNode[], edges: GraphLayoutEdge[]): GraphLayout {
  const spots: Record<string, GraphLayoutNode> = {};
  nodes.forEach(function (node) {
    spots[node.id] = node;
  });
  return {
    ratio: GRAPH_STAGE_W + " / " + GRAPH_STAGE_H,
    nodeW: GRAPH_NODE_SIZE,
    nodeH: (GRAPH_NODE_SIZE / GRAPH_STAGE_H) * GRAPH_STAGE_W,
    edges: edges.map(function (edge) {
      const a = spots[edge.from]!;
      const b = spots[edge.to]!;
      return {
        id: graphEdgeId(edge.from, edge.to),
        from: edge.from,
        to: edge.to,
        x1: a.x,
        y1: a.y,
        x2: b.x,
        y2: b.y,
        mx: (a.x + b.x) / 2,
        my: (a.y + b.y) / 2,
      };
    }),
  };
}
