/** The code shown beside the visualization. `timeline.ts` points into it (see timeline.test.ts). */
export const SOURCE = `class RbNode {
  left: RbNode | null = null;
  right: RbNode | null = null;
  parent: RbNode | null = null;
  red = true; // a new node is always red
  constructor(public key: number) {}
}

class RedBlackTree {
  root: RbNode | null = null;

  insert(key: number) {
    const node = new RbNode(key);
    let parent: RbNode | null = null;
    for (let at = this.root; at; at = key < at.key ? at.left : at.right) parent = at;
    node.parent = parent;
    if (!parent) this.root = node;
    else if (key < parent.key) parent.left = node;
    else parent.right = node;
    this.fix(node);
  }

  fix(n: RbNode) {
    while (n.parent?.red) { // two reds in a row
      const p = n.parent;
      const g = p.parent!; // a red node is never the root
      const onLeft = p === g.left;
      const uncle = onLeft ? g.right : g.left;
      if (uncle?.red) { // red uncle: recolor, move the problem up
        p.red = false;
        uncle.red = false;
        g.red = true;
        n = g;
      } else {
        if (n === (onLeft ? p.right : p.left)) { // a bend: straighten it
          n = p;
          this.rotate(n, onLeft ? "left" : "right");
        }
        n.parent!.red = false; // a line: rotate at the grandparent
        g.red = true;
        this.rotate(g, onLeft ? "right" : "left");
      }
    }
    this.root!.red = false; // the root is always black
  }

  rotate(x: RbNode, dir: "left" | "right") {
    const y = (dir === "left" ? x.right : x.left)!;
    const inner = dir === "left" ? y.left : y.right;
    if (dir === "left") { x.right = inner; y.left = x; }
    else { x.left = inner; y.right = x; }
    if (inner) inner.parent = x;
    y.parent = x.parent;
    if (!x.parent) this.root = y;
    else if (x === x.parent.left) x.parent.left = y;
    else x.parent.right = y;
    x.parent = y;
  }
}`;
