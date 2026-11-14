import type { TraversalOrder } from "@cs/data-structures-shared";

/** The code shown beside the visualization, one excerpt per traversal. The timeline finds its lines by text (see `lineOf`). */

const HEAD = `class Node<T> {
  constructor(
    public value: T,
    public left: Node<T> | null = null,
    public right: Node<T> | null = null,
  ) {}
}

const tree = new Node("A",
  new Node("B", new Node("D"), new Node("E")),
  new Node("C", new Node("F"), new Node("G")),
);

`;

export const SOURCES: Record<TraversalOrder, string> = {
  preorder: `${HEAD}function preorder(node: Node<string> | null) {
  if (!node) return;
  console.log(node.value); // 1. the node
  preorder(node.left); //     2. its left subtree
  preorder(node.right); //    3. its right subtree
}

preorder(tree);`,

  inorder: `${HEAD}function inorder(node: Node<string> | null) {
  if (!node) return;
  inorder(node.left); //      1. its left subtree
  console.log(node.value); // 2. the node
  inorder(node.right); //     3. its right subtree
}

inorder(tree);`,

  postorder: `${HEAD}function postorder(node: Node<string> | null) {
  if (!node) return;
  postorder(node.left); //    1. its left subtree
  postorder(node.right); //   2. its right subtree
  console.log(node.value); // 3. the node
}

postorder(tree);`,

  levelorder: `${HEAD}function levelOrder(root: Node<string>) {
  const queue = [root];
  while (queue.length > 0) {
    const node = queue.shift()!;
    console.log(node.value);
    if (node.left) queue.push(node.left);
    if (node.right) queue.push(node.right);
  }
}

levelOrder(tree);`,
};

export const EXPRESSION_SOURCE = `type Expr = number | { op: "+" | "-" | "*"; left: Expr; right: Expr };

// (2 + 3) * (8 - 4)
const expr: Expr = {
  op: "*",
  left: { op: "+", left: 2, right: 3 },
  right: { op: "-", left: 8, right: 4 },
};

function evaluate(node: Expr): number {
  if (typeof node === "number") return node;
  const left = evaluate(node.left);
  const right = evaluate(node.right);
  if (node.op === "+") return left + right;
  if (node.op === "-") return left - right;
  return left * right;
}

evaluate(expr); // 20`;
