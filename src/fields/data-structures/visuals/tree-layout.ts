/**
 * Pure layout for the tree renderer (general trees and binary trees).
 * Single source of truth, like the stack and queue layout:
 *
 *  - the site's TreeView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same tree.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords). Every top-level name
 * is prefixed (TREE_, tree) because the kit inlines all geometry files into one scope.
 *
 * The layout is computed from the whole tree, hidden nodes included, so a node that appears
 * later never pushes the others around. All coordinates are percents of the stage: x of its
 * width, y of its height.
 *
 *  - general tree: leaves take the slots left to right, and a parent is centered over its children.
 *  - binary tree: every node takes the slot of its position in the in-order walk (left subtree,
 *    node, right subtree), so a missing child leaves a visible gap and left stays left.
 */

export interface TreeLayoutNode {
  id: string;
  /** Child ids in order. In a binary tree: [left, right], with null for an empty side. */
  children: (string | null)[];
}

export interface TreeSpot {
  /** Center of the node. */
  x: number;
  y: number;
}

export interface TreeEdge {
  from: string;
  to: string;
  /** From the bottom of the parent to the top of the child. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TreeLayout {
  /** CSS aspect-ratio of the stage, such as "100 / 56". */
  ratio: string;
  /** Node size in percent of the stage's width and height. A binary node is a circle, a general node is a pill. */
  nodeW: number;
  nodeH: number;
  round: boolean;
  spots: Record<string, TreeSpot>;
  depths: Record<string, number>;
  edges: TreeEdge[];
}

/** Longest label that fits a node. Both limits are enforced by the kit's validator. */
export const TREE_LABEL_MAX = 6;
export const TREE_BINARY_LABEL_MAX = 3;
export const TREE_MAX_NODES = 16;
export const TREE_MAX_LEAVES = 7;
export const TREE_BINARY_MAX_NODES = 11;

const TREE_GENERAL_W = 13;
const TREE_GENERAL_H = 7; // in stage-width units, like every y below until the final conversion
const TREE_BINARY_W = 8;
const TREE_BINARY_H = 8;
const TREE_BADGE_ROOM = 5;

function treeClamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function treeLayout(nodes: TreeLayoutNode[], binary: boolean): TreeLayout {
  const byId: Record<string, TreeLayoutNode> = {};
  nodes.forEach(function (node) {
    byId[node.id] = node;
  });

  const depths: Record<string, number> = {};
  const slots: Record<string, number> = {};
  let next = 0;
  let deepest = 0;

  function place(id: string, depth: number): void {
    depths[id] = depth;
    if (depth > deepest) deepest = depth;
    const children = byId[id]!.children;
    if (binary) {
      const left = children[0] ?? null;
      const right = children[1] ?? null;
      if (left !== null) place(left, depth + 1);
      slots[id] = next++;
      if (right !== null) place(right, depth + 1);
      return;
    }
    const kids = children.filter(function (child) {
      return child !== null;
    }) as string[];
    if (kids.length === 0) {
      slots[id] = next++;
      return;
    }
    kids.forEach(function (child) {
      place(child, depth + 1);
    });
    slots[id] = (slots[kids[0]!]! + slots[kids[kids.length - 1]!]!) / 2;
  }
  if (nodes.length > 0) place(nodes[0]!.id, 0);

  const nodeW = binary ? TREE_BINARY_W : TREE_GENERAL_W;
  const nodeHeight = binary ? TREE_BINARY_H : TREE_GENERAL_H;
  const height = treeClamp(24 + 16 * deepest, 40, 80);
  const margin = nodeW / 2 + 2;
  const span = next - 1;
  const top = nodeHeight / 2 + 2;
  const bottom = nodeHeight / 2 + TREE_BADGE_ROOM + 2;
  const pitch = deepest > 0 ? (height - top - bottom) / deepest : 0;

  const spots: Record<string, TreeSpot> = {};
  Object.keys(depths).forEach(function (id) {
    spots[id] = {
      x: span > 0 ? margin + (slots[id]! * (100 - 2 * margin)) / span : 50,
      y: ((deepest === 0 ? height / 2 : top + depths[id]! * pitch) / height) * 100,
    };
  });

  const nodeH = (nodeHeight / height) * 100;
  const edges: TreeEdge[] = [];
  Object.keys(depths).forEach(function (id) {
    byId[id]!.children.forEach(function (child) {
      if (child === null) return;
      edges.push({
        from: id,
        to: child,
        x1: spots[id]!.x,
        y1: spots[id]!.y + nodeH / 2,
        x2: spots[child]!.x,
        y2: spots[child]!.y - nodeH / 2,
      });
    });
  });

  return { ratio: "100 / " + height, nodeW: nodeW, nodeH: nodeH, round: binary, spots: spots, depths: depths, edges: edges };
}

/**
 * The mark an edge is drawn with: the shared mark when both ends have it (a path or a subtree lights up
 * as one piece), "dim" when either end is out of play, and null for an ordinary edge.
 */
export function treeEdgeMark(from: string | undefined, to: string | undefined): string | null {
  if (from === "dim" || to === "dim") return "dim";
  return from !== undefined && from === to ? from : null;
}
