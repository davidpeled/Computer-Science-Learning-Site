import type { VizMark } from "@cs/visualization";

/**
 * The frame type for trees: a general tree (any number of children) and a binary tree (at most two).
 *
 * The *shape* of a tree never changes during a lesson, so it lives apart from the frame: a
 * `TreeShape` is given to the renderer once, and every step only says what is marked, what is not
 * drawn yet, what has been visited and which small notes to show. Positions come from the whole
 * shape, so a node that appears later does not push the others around.
 *
 * The first node of a shape is its root.
 */
export type TreeKind = "tree" | "binary-tree";

export interface TreeNode {
  id: string;
  /** Short text drawn in the node, such as "src" or "B". */
  label: string;
  /** Child ids in order. A binary tree writes [left, right] and uses null for an empty side. */
  children: (string | null)[];
}

export interface TreeShape {
  kind: TreeKind;
  nodes: TreeNode[];
}

export interface TreeFrame {
  marks: Record<string, VizMark>;
  /** Nodes that do not exist yet in this step. They are not drawn, but they keep their place. */
  hidden: string[];
  /** Node ids in the order they were visited. Drawn as a strip of chips below the tree. */
  visited: string[];
  /** A few characters shown under a node, such as its depth or the value it computed. */
  badges: Record<string, string>;
  /**
   * Text drawn in a node for this step only, in place of the shape's label. Use it when values move
   * between fixed places, as in a heap swapping a child with its parent. The strip uses it too.
   */
  labels?: Record<string, string>;
}

export function treeFrame(init: Partial<TreeFrame> = {}): TreeFrame {
  return { marks: {}, hidden: [], visited: [], badges: {}, ...init };
}

/* ───────────────────────── Building a shape ────────────────────────── */

export interface TreeSpec {
  id: string;
  label: string;
  children: (TreeSpec | null)[];
}

/** One node and the nodes below it: `branch("a", "A", branch("b", "B"), null)`. */
export function branch(id: string, label: string, ...children: (TreeSpec | null)[]): TreeSpec {
  return { id, label, children };
}

/** Flattens a nested spec into a shape (root first, then depth first, left to right). */
export function defineTree(kind: TreeKind, root: TreeSpec): TreeShape {
  const nodes: TreeNode[] = [];
  const seen = new Set<string>();
  const visit = (spec: TreeSpec): void => {
    if (seen.has(spec.id)) throw new Error(`Duplicate tree node id "${spec.id}".`);
    seen.add(spec.id);
    const children = [...spec.children];
    if (kind === "tree" && children.includes(null)) throw new Error(`A general tree has no empty child slots ("${spec.id}").`);
    if (kind === "binary-tree") {
      while (children.at(-1) === null) children.pop();
      if (children.length > 2) throw new Error(`"${spec.id}" has more than two children.`);
    }
    nodes.push({ id: spec.id, label: spec.label, children: children.map((child) => child?.id ?? null) });
    for (const child of spec.children) if (child) visit(child);
  };
  visit(root);
  return { kind, nodes };
}

/* ─────────────────────────────── Queries ───────────────────────────── */

export function nodeMap(shape: TreeShape): Map<string, TreeNode> {
  return new Map(shape.nodes.map((node) => [node.id, node]));
}

/** The real children of a node, left to right, without the empty slots of a binary tree. */
export function childIds(node: TreeNode): string[] {
  return node.children.filter((child): child is string => child !== null);
}

export function rootOf(shape: TreeShape): TreeNode {
  return shape.nodes[0]!;
}

/** Parent id per node, null for the root. */
export function parentMap(shape: TreeShape): Map<string, string | null> {
  const parents = new Map<string, string | null>([[rootOf(shape).id, null]]);
  for (const node of shape.nodes) for (const child of childIds(node)) parents.set(child, node.id);
  return parents;
}

export function isLeaf(node: TreeNode): boolean {
  return childIds(node).length === 0;
}

/** Steps from the root down to the node. The root is at depth 0. */
export function depthOf(shape: TreeShape, id: string): number {
  return pathTo(shape, id).length - 1;
}

/** Steps from the node down to its deepest leaf. A leaf has height 0. */
export function heightOf(shape: TreeShape, id: string): number {
  const nodes = nodeMap(shape);
  const height = (current: string): number => {
    const kids = childIds(nodes.get(current)!);
    return kids.length === 0 ? 0 : 1 + Math.max(...kids.map(height));
  };
  return height(id);
}

/** The node and everything below it, in pre-order. */
export function subtreeIds(shape: TreeShape, id: string): string[] {
  const nodes = nodeMap(shape);
  const walk = (current: string): string[] => [current, ...childIds(nodes.get(current)!).flatMap(walk)];
  return walk(id);
}

/** Ids from the root down to the node, both included. */
export function pathTo(shape: TreeShape, id: string): string[] {
  const parents = parentMap(shape);
  const path: string[] = [];
  for (let current: string | null | undefined = id; current; current = parents.get(current)) path.unshift(current);
  return path;
}

export const labelOf = (shape: TreeShape, id: string): string => nodeMap(shape).get(id)!.label;

/** The text a node shows in one step: its label for that step if the frame gives one, else the shape's. */
export const shownLabel = (shape: TreeShape, frame: Pick<TreeFrame, "labels">, id: string): string => frame.labels?.[id] ?? labelOf(shape, id);

/* ────────────────────────────── Traversals ─────────────────────────── */

export type TraversalOrder = "preorder" | "inorder" | "postorder" | "levelorder";

/** Node, then its children. */
export function preorder(shape: TreeShape): string[] {
  return subtreeIds(shape, rootOf(shape).id);
}

/** Left subtree, node, right subtree. Binary trees only. */
export function inorder(shape: TreeShape): string[] {
  const nodes = nodeMap(shape);
  const walk = (id: string | null): string[] => {
    if (id === null) return [];
    const [left = null, right = null] = nodes.get(id)!.children;
    return [...walk(left), id, ...walk(right)];
  };
  return walk(rootOf(shape).id);
}

/** Children, then the node. */
export function postorder(shape: TreeShape): string[] {
  const nodes = nodeMap(shape);
  const walk = (id: string): string[] => [...childIds(nodes.get(id)!).flatMap(walk), id];
  return walk(rootOf(shape).id);
}

/** Row by row, top to bottom, left to right. */
export function levelorder(shape: TreeShape): string[] {
  const nodes = nodeMap(shape);
  const queue = [rootOf(shape).id];
  const out: string[] = [];
  while (queue.length > 0) {
    const id = queue.shift()!;
    out.push(id);
    queue.push(...childIds(nodes.get(id)!));
  }
  return out;
}

/* ─────────────────────────── Facts about a node ────────────────────── */

export interface NodeFacts {
  label: string;
  /** "root", "leaf" or "inner" (has a parent and children). A lone root is a "root". */
  role: "root" | "leaf" | "inner";
  parent: string | null;
  children: string[];
  /** Binary trees only: the label on each side, or null. */
  left: string | null;
  right: string | null;
  depth: number;
  height: number;
  /** How many nodes the subtree has, the node included. */
  size: number;
  /** Labels from the root down to the node. */
  path: string[];
}

export function describeNode(shape: TreeShape, id: string): NodeFacts {
  const nodes = nodeMap(shape);
  const node = nodes.get(id)!;
  const parent = parentMap(shape).get(id) ?? null;
  const label = (target: string | null | undefined) => (target ? nodes.get(target)!.label : null);
  return {
    label: node.label,
    role: parent === null ? "root" : isLeaf(node) ? "leaf" : "inner",
    parent: label(parent),
    children: childIds(node).map((child) => nodes.get(child)!.label),
    left: label(node.children[0]),
    right: label(node.children[1]),
    depth: depthOf(shape, id),
    height: heightOf(shape, id),
    size: subtreeIds(shape, id).length,
    path: pathTo(shape, id).map((step) => nodes.get(step)!.label),
  };
}

/** A sentence per visible parent, for screen readers: "src has children app, ui and lib." */
export function describeTree(shape: TreeShape, hidden: readonly string[] = [], labels: Readonly<Record<string, string>> = {}): string {
  const nodes = new Map(shape.nodes.map((node) => [node.id, { ...node, label: labels[node.id] ?? node.label }]));
  const shown = [...nodes.values()].filter((node) => !hidden.includes(node.id));
  const sentences = shown.flatMap((node) => {
    const kids = childIds(node).filter((child) => !hidden.includes(child));
    if (kids.length === 0) return [];
    const names = kids.map((child) => nodes.get(child)!.label);
    const list = names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
    return [`${node.label} has ${names.length === 1 ? "child" : "children"} ${list}.`];
  });
  const first = shown.find((node) => node.id === rootOf(shape).id);
  const lead = first ? `A ${shape.kind === "tree" ? "tree" : "binary tree"} with ${shown.length} ${shown.length === 1 ? "node" : "nodes"}, rooted at ${first.label}.` : "An empty tree.";
  return [lead, ...sentences].join(" ");
}
