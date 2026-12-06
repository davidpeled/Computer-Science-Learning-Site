/** The code shown beside the visualization. `timeline.ts` points into it (see timeline.test.ts). */
export const SOURCE = `class AvlNode {
  left: AvlNode | null = null;
  right: AvlNode | null = null;
  height = 1;
  constructor(public key: number) {}
}

const height = (n: AvlNode | null) => (n ? n.height : 0);
const balance = (n: AvlNode) => height(n.left) - height(n.right);
const update = (n: AvlNode) => {
  n.height = 1 + Math.max(height(n.left), height(n.right));
};

function rotateRight(n: AvlNode): AvlNode {
  const l = n.left!;
  n.left = l.right;
  l.right = n;
  update(n);
  update(l);
  return l;
}

function rotateLeft(n: AvlNode): AvlNode {
  const r = n.right!;
  n.right = r.left;
  r.left = n;
  update(n);
  update(r);
  return r;
}

function insert(n: AvlNode | null, key: number): AvlNode {
  if (!n) return new AvlNode(key);
  if (key < n.key) n.left = insert(n.left, key);
  else n.right = insert(n.right, key);
  update(n);
  const b = balance(n);
  if (b > 1) { // left side too tall
    if (key > n.left!.key) n.left = rotateLeft(n.left!); // left-right
    return rotateRight(n);
  }
  if (b < -1) { // right side too tall
    if (key < n.right!.key) n.right = rotateRight(n.right!); // right-left
    return rotateLeft(n);
  }
  return n;
}`;
