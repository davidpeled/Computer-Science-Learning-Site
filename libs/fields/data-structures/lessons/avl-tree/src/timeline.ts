import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { branch, defineTree, lineOf, treeFrame, type TreeFrame } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { balance, insertPlain, places, rotateAt, type AvlNode } from "./avl";

const at = (needle: string, nth = 1) => lineOf(SOURCE, needle, nth);

export const LINES = {
  newNode: at("if (!n) return new AvlNode(key)"),
  descend: [at("if (key < n.key) n.left = insert(n.left, key)"), at("else n.right = insert(n.right, key)")],
  measure: [at("update(n);", 3), at("const b = balance(n)")],
  rightTall: at("if (b < -1)"),
  rotateLeft: [at("return rotateLeft(n)"), at("const r = n.right!"), at("n.right = r.left"), at("r.left = n")],
  rightLeft: [at("if (key < n.right!.key)"), at("const l = n.left!"), at("n.left = l.right"), at("l.right = n")],
  balanced: at("return n;"),
} as const;

const placeId = (index: number) => `p${index}`;

/**
 * The places a key can take during the run, numbered like an array-shaped tree (root 1, children of i at 2i and
 * 2i + 1). Only the places the run uses are drawn. Places never move: a rotation moves keys between them, which
 * the frame shows with `labels` (a place's own label, its number, is never shown: every step labels every filled place). A binary tree is drawn in in-order position, so keys always read left to right
 * in sorted order.
 */
export const PLACES = defineTree(
  "binary-tree",
  branch(
    "p1",
    "1",
    branch("p2", "2", branch("p4", "4"), null),
    branch("p3", "3", branch("p6", "6", null, branch("p13", "13")), branch("p7", "7", branch("p14", "14"), branch("p15", "15"))),
  ),
);

/** A badge for a node's balance: left height minus right height. */
const showBalance = (n: AvlNode) => {
  const b = balance(n);
  return b > 0 ? `+${b}` : String(b);
};

/** The frame for a tree: every key in its place, empty places hidden, each node's balance as its badge. */
export function avlFrame(root: AvlNode | null, marks: Record<number, VizMark> = {}): TreeFrame {
  const filled = places(root);
  const known = new Set(PLACES.nodes.map((node) => node.id));
  for (const index of filled.keys()) if (!known.has(placeId(index))) throw new Error(`Place ${index} is not drawn.`);
  const byKey = new Map([...filled].map(([index, node]) => [node.key, index]));
  return treeFrame({
    marks: Object.fromEntries(Object.entries(marks).map(([key, mark]) => [placeId(byKey.get(Number(key))!), mark])),
    hidden: PLACES.nodes.map((node) => node.id).filter((id) => ![...filled.keys()].map(placeId).includes(id)),
    badges: Object.fromEntries([...filled].map(([index, node]) => [placeId(index), showBalance(node)])),
    labels: Object.fromEntries([...filled].map(([index, node]) => [placeId(index), String(node.key)])),
  });
}

/**
 * Insert 10, 20, 30, 40, 50 and 35 into an AVL tree, showing each insert before and after its fix. The tree is
 * built with the lesson's own functions (avl.ts): a plain insert, then the rotations `insert` would make.
 *
 * Colors: change = the new key, focus = a node out of balance, accent = the keys a rotation moves,
 * settled = balanced again.
 */
export function record(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  let root: AvlNode | null = null;

  root = insertPlain(root, 10);
  rec.step(avlFrame(root, { 10: "change" }), "Insert 10 into an empty tree: it becomes the root. The badge under each node is its balance: the height of its left side minus the height of its right side.", LINES.newNode);

  root = insertPlain(root, 20);
  rec.step(avlFrame(root, { 20: "change" }), "Insert 20. It is larger than 10, so it goes right, like in any search tree. 10's right side is one taller now: balance −1, still allowed.", [...LINES.descend, LINES.newNode]);

  root = insertPlain(root, 30);
  rec.step(
    avlFrame(root, { 30: "change", 10: "focus" }),
    "Insert 30: right of 10, right of 20. On the way back up, 10's balance is −2. An AVL tree only allows −1, 0 or +1, so 10 must be fixed. This is three keys in a line, the start of a slow tree.",
    [...LINES.measure, LINES.rightTall],
  );

  root = rotateAt(root, 10, "left");
  rec.step(
    avlFrame(root, { 10: "accent", 20: "accent", 30: "accent" }),
    "Rotate left at 10: 20, its right child, moves up, and 10 becomes 20's left child. Left to right the keys still read 10, 20, 30, but the tree is one level shorter.",
    LINES.rotateLeft,
  );

  root = insertPlain(root, 40);
  rec.step(avlFrame(root, { 40: "change" }), "Insert 40: right of 20, right of 30. 30 is −1 and 20 is −1. Both are allowed, so nothing moves.", [...LINES.measure, LINES.balanced]);

  root = insertPlain(root, 50);
  rec.step(
    avlFrame(root, { 50: "change", 30: "focus" }),
    "Insert 50. Going back up, 30 is the first node out of balance (−2). Fixing the lowest one is enough: that subtree gets its old height back, so everything above it does too.",
    [...LINES.measure, LINES.rightTall],
  );

  root = rotateAt(root, 30, "left");
  rec.step(
    avlFrame(root, { 30: "accent", 40: "accent", 50: "accent", 20: "settled" }),
    "Rotate left at 30: 40 moves up between 30 and 50. 20's balance is back to −1. One rotation, a few pointer changes, and the whole tree is balanced.",
    LINES.rotateLeft,
  );

  root = insertPlain(root, 35);
  rec.step(
    avlFrame(root, { 35: "change", 20: "focus", 40: "focus" }),
    "Insert 35: right of 20, left of 40, right of 30. 20 is now −2, but this time the new key went right and then left. A single left rotation at 20 would just move the bend to the other side.",
    [...LINES.measure, LINES.rightTall],
  );

  root = rotateAt(root, 40, "right");
  rec.step(
    avlFrame(root, { 30: "accent", 40: "accent", 35: "accent" }),
    "So first straighten the bend: rotate right at 40. 30 moves up, and the tall part of 20's right side is now a straight line to the right: 30, 40, 50.",
    LINES.rightLeft,
  );

  root = rotateAt(root, 20, "left");
  rec.step(
    avlFrame(root, { 20: "accent", 30: "accent", 40: "accent" }),
    "Then rotate left at 20, the same fix as before: 30 becomes the root, with 20 on its left and 40 on its right. 35 has moved under 40. This pair of rotations is the right-left case.",
    LINES.rotateLeft,
  );

  rec.step(
    avlFrame(root, { 10: "settled", 20: "settled", 30: "settled", 35: "settled", 40: "settled", 50: "settled" }),
    "Every balance is −1, 0 or +1 and the tree has three levels. A plain search tree would have put the same keys in a chain of five levels. That bound keeps search, insert and delete O(log n).",
    LINES.balanced,
  );

  return rec.done();
}
