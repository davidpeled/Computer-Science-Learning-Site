/** A runnable twin of the code the lesson shows, so a test can check what the animation claims. */
export class AvlNode {
  left: AvlNode | null = null;
  right: AvlNode | null = null;
  height = 1;
  constructor(public key: number) {}
}

export const height = (n: AvlNode | null) => (n ? n.height : 0);
export const balance = (n: AvlNode) => height(n.left) - height(n.right);
const update = (n: AvlNode) => {
  n.height = 1 + Math.max(height(n.left), height(n.right));
};

export function rotateRight(n: AvlNode): AvlNode {
  const l = n.left!;
  n.left = l.right;
  l.right = n;
  update(n);
  update(l);
  return l;
}

export function rotateLeft(n: AvlNode): AvlNode {
  const r = n.right!;
  n.right = r.left;
  r.left = n;
  update(n);
  update(r);
  return r;
}

export function insert(n: AvlNode | null, key: number): AvlNode {
  if (!n) return new AvlNode(key);
  if (key < n.key) n.left = insert(n.left, key);
  else n.right = insert(n.right, key);
  update(n);
  const b = balance(n);
  if (b > 1) {
    if (key > n.left!.key) n.left = rotateLeft(n.left!);
    return rotateRight(n);
  }
  if (b < -1) {
    if (key < n.right!.key) n.right = rotateRight(n.right!);
    return rotateLeft(n);
  }
  return n;
}

/* ─────────── Helpers for the animation: the same steps, one at a time ─────────── */

/** A plain search-tree insert that updates heights but does not rebalance: the moment before the fix. */
export function insertPlain(n: AvlNode | null, key: number): AvlNode {
  if (!n) return new AvlNode(key);
  if (key < n.key) n.left = insertPlain(n.left, key);
  else n.right = insertPlain(n.right, key);
  update(n);
  return n;
}

/** Rotate the subtree rooted at `key`, then fix the heights above it. Returns the new root of the whole tree. */
export function rotateAt(n: AvlNode, key: number, direction: "left" | "right"): AvlNode {
  if (n.key === key) return direction === "left" ? rotateLeft(n) : rotateRight(n);
  if (key < n.key) n.left = rotateAt(n.left!, key, direction);
  else n.right = rotateAt(n.right!, key, direction);
  update(n);
  return n;
}

/** Every node with the index it would have in an array-shaped tree: root 1, children of i at 2i and 2i + 1. */
export function places(root: AvlNode | null): Map<number, AvlNode> {
  const out = new Map<number, AvlNode>();
  const walk = (n: AvlNode | null, index: number) => {
    if (!n) return;
    out.set(index, n);
    walk(n.left, 2 * index);
    walk(n.right, 2 * index + 1);
  };
  walk(root, 1);
  return out;
}

/** The keys inserted in the lesson, in order. */
export const INSERTS = [10, 20, 30, 40, 50, 35] as const;
