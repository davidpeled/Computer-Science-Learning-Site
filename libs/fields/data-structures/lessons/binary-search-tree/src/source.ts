/** The code shown beside the visualizations. The timelines find their lines by text (see `lineOf`). */
export const SOURCE = `class Node {
  left: Node | null = null;
  right: Node | null = null;
  constructor(public key: number) {}
}

class SearchTree {
  root: Node | null = null;

  has(key: number): boolean {
    let node = this.root;
    while (node) {
      if (key === node.key) return true;
      node = key < node.key ? node.left : node.right;
    }
    return false;
  }

  insert(key: number) {
    if (!this.root) return void (this.root = new Node(key));
    let node = this.root;
    for (;;) {
      if (key === node.key) return; // already there
      const side = key < node.key ? "left" : "right";
      const next = node[side];
      if (!next) return void (node[side] = new Node(key));
      node = next;
    }
  }
}`;

export const DELETE_SOURCE = `function remove(node: Node | null, key: number): Node | null {
  if (!node) return null; // the key is not in the tree
  if (key < node.key) node.left = remove(node.left, key);
  else if (key > node.key) node.right = remove(node.right, key);
  else {
    if (!node.left) return node.right; // the right side takes its place
    if (!node.right) return node.left; // the left side takes its place
    let successor = node.right; // two children: the smallest key on the right
    while (successor.left) successor = successor.left;
    node.key = successor.key;
    node.right = remove(node.right, successor.key);
  }
  return node;
}

tree.root = remove(tree.root, key);`;
