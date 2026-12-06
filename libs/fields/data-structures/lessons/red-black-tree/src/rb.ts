/**
 * A runnable twin of the code the lesson shows (source.ts), so a test can check what the animation claims.
 * The only addition is `trace`: an optional hook the animation uses to see the tree at each moment of a fix.
 */
export class RbNode {
  left: RbNode | null = null;
  right: RbNode | null = null;
  parent: RbNode | null = null;
  red = true;
  constructor(public key: number) {}
}

/** A moment worth showing: a key was placed, a recolor, a rotation that straightens a bend, the fixing rotation, the root painted black. */
export type RbEvent =
  | { kind: "placed"; key: number }
  | { kind: "recolor"; keys: number[] }
  | { kind: "straighten"; keys: number[] }
  | { kind: "rotate"; keys: number[] }
  | { kind: "root"; key: number; changed: boolean };

export class RedBlackTree {
  root: RbNode | null = null;

  constructor(private readonly trace?: (event: RbEvent) => void) {}

  insert(key: number) {
    const node = new RbNode(key);
    let parent: RbNode | null = null;
    for (let at = this.root; at; at = key < at.key ? at.left : at.right) parent = at;
    node.parent = parent;
    if (!parent) this.root = node;
    else if (key < parent.key) parent.left = node;
    else parent.right = node;
    this.trace?.({ kind: "placed", key });
    this.fix(node);
  }

  fix(n: RbNode) {
    while (n.parent?.red) {
      const p = n.parent;
      const g = p.parent!;
      const onLeft = p === g.left;
      const uncle = onLeft ? g.right : g.left;
      if (uncle?.red) {
        p.red = false;
        uncle.red = false;
        g.red = true;
        n = g;
        this.trace?.({ kind: "recolor", keys: [p.key, uncle.key, g.key] });
      } else {
        if (n === (onLeft ? p.right : p.left)) {
          const bend = n;
          n = p;
          this.rotate(n, onLeft ? "left" : "right");
          this.trace?.({ kind: "straighten", keys: [p.key, bend.key] });
        }
        n.parent!.red = false;
        g.red = true;
        this.rotate(g, onLeft ? "right" : "left");
        this.trace?.({ kind: "rotate", keys: [n.key, n.parent!.key, g.key] });
      }
    }
    const changed = this.root!.red;
    this.root!.red = false;
    this.trace?.({ kind: "root", key: this.root!.key, changed });
  }

  rotate(x: RbNode, dir: "left" | "right") {
    const y = (dir === "left" ? x.right : x.left)!;
    const inner = dir === "left" ? y.left : y.right;
    if (dir === "left") {
      x.right = inner;
      y.left = x;
    } else {
      x.left = inner;
      y.right = x;
    }
    if (inner) inner.parent = x;
    y.parent = x.parent;
    if (!x.parent) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    x.parent = y;
  }
}

/** Every node with the index it would have in an array-shaped tree: root 1, children of i at 2i and 2i + 1. */
export function places(root: RbNode | null): Map<number, RbNode> {
  const out = new Map<number, RbNode>();
  const walk = (n: RbNode | null, index: number) => {
    if (!n) return;
    out.set(index, n);
    walk(n.left, 2 * index);
    walk(n.right, 2 * index + 1);
  };
  walk(root, 1);
  return out;
}

/** The keys inserted in the lesson, in order. */
export const INSERTS = [10, 20, 30, 15, 25, 27] as const;
