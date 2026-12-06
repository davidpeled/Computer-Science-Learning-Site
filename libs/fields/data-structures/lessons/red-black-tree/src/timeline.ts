import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { branch, defineTree, lineOf, treeFrame, type TreeFrame } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { INSERTS, RedBlackTree, places, type RbEvent, type RbNode } from "./rb";

const at = (needle: string, nth = 1) => lineOf(SOURCE, needle, nth);

export const LINES = {
  place: [at("const node = new RbNode(key)"), at("for (let at = this.root"), at("this.fix(node)")],
  twoReds: at("while (n.parent?.red)"),
  uncle: at("const uncle = onLeft"),
  recolor: [at("if (uncle?.red)"), at("p.red = false"), at("uncle.red = false"), at("g.red = true", 1), at("n = g")],
  bend: [at("if (n === (onLeft ? p.right : p.left))"), at("n = p;"), at('this.rotate(n, onLeft ? "left" : "right")')],
  line: [at("n.parent!.red = false"), at("g.red = true", 2), at('this.rotate(g, onLeft ? "right" : "left")')],
  root: at("this.root!.red = false"),
  newRed: at("red = true; // a new node is always red"),
} as const;

const placeId = (index: number) => `p${index}`;

/**
 * The places a key can take during the run, numbered like an array-shaped tree (root 1, children of i at 2i and
 * 2i + 1). Only the places the run uses are drawn, and they never move: a rotation moves keys between them, which
 * the frame shows with `labels` (a place's own label, its number, never shows: every step labels every filled place).
 * A binary tree is drawn in in-order position, so keys always read left to right in sorted order.
 */
export const PLACES = defineTree(
  "binary-tree",
  branch(
    "p1",
    "1",
    branch("p2", "2", null, branch("p5", "5")),
    branch("p3", "3", branch("p6", "6", branch("p12", "12"), branch("p13", "13")), branch("p7", "7")),
  ),
);

/** The tree at one moment: the key and color in each filled place. */
export interface Snapshot {
  places: { index: number; key: number; red: boolean }[];
}

export function snapshot(root: RbNode | null): Snapshot {
  return { places: [...places(root)].map(([index, node]) => ({ index, key: node.key, red: node.red })) };
}

/**
 * The frame for a snapshot: every key in its place, empty places hidden, each node's color as its badge. The
 * shared marks keep their meaning (see `record`), so a node's own color is a word under it.
 */
export function rbFrame(tree: Snapshot, marks: Record<number, VizMark> = {}): TreeFrame {
  const known = new Set(PLACES.nodes.map((node) => node.id));
  for (const { index } of tree.places) if (!known.has(placeId(index))) throw new Error(`Place ${index} is not drawn.`);
  const byKey = new Map(tree.places.map(({ index, key }) => [key, index]));
  const shown = new Set(tree.places.map(({ index }) => placeId(index)));
  return treeFrame({
    marks: Object.fromEntries(Object.entries(marks).map(([key, mark]) => [placeId(byKey.get(Number(key))!), mark])),
    hidden: PLACES.nodes.map((node) => node.id).filter((id) => !shown.has(id)),
    badges: Object.fromEntries(tree.places.map(({ index, red }) => [placeId(index), red ? "red" : "black"])),
    labels: Object.fromEntries(tree.places.map(({ index, key }) => [placeId(index), String(key)])),
  });
}

/** Every moment of the run, with the tree as it was right then. Built by the lesson's own code (rb.ts). */
export function moments(): { event: RbEvent; tree: Snapshot }[] {
  const out: { event: RbEvent; tree: Snapshot }[] = [];
  const tree: RedBlackTree = new RedBlackTree((event) => out.push({ event, tree: snapshot(tree.root) }));
  for (const key of INSERTS) tree.insert(key);
  return out;
}

/** The kinds of moment the captions below are written for, in order. A test checks the code really does this. */
export const EXPECTED = [
  "placed:10", "root:10",
  "placed:20", "root:10",
  "placed:30", "rotate", "root:20",
  "placed:15", "recolor", "root:20",
  "placed:25", "root:20",
  "placed:27", "straighten", "rotate", "root:20",
] as const;

/**
 * Insert 10, 20, 30, 15, 25 and 27 into a red-black tree, showing each insert and each step of its fix: a
 * rotation for a straight line, a recolor for a red uncle, and a double rotation for a bend.
 *
 * Colors: change = the new key, focus = two reds in a row (the problem), accent = the keys a recolor or rotation
 * touches, settled = every rule holds. A node's own color is the word under it.
 */
export function record(): Timeline<TreeFrame> {
  const m = moments();
  const rec = createRecorder<TreeFrame>();

  rec.step(
    rbFrame(m[1]!.tree, { 10: "change" }),
    "Insert 10 into an empty tree. Every new node starts red, but the root must be black, so the fix just paints it black. The word under a node is its color.",
    [LINES.newRed, ...LINES.place, LINES.root],
  );
  rec.step(
    rbFrame(m[2]!.tree, { 20: "change" }),
    "Insert 20: larger than 10, so it goes right, like in any search tree. It is red, and its parent is black. Two reds are not touching, so nothing needs fixing.",
    [...LINES.place, LINES.twoReds],
  );
  rec.step(
    rbFrame(m[4]!.tree, { 30: "change", 20: "focus" }),
    "Insert 30, right of 20. Now red 30 sits under red 20: two reds in a row, which the rules forbid. 20's sibling (30's uncle) is empty, and empty counts as black.",
    [LINES.twoReds, LINES.uncle],
  );
  rec.step(
    rbFrame(m[5]!.tree, { 10: "accent", 20: "accent", 30: "accent" }),
    "10, 20, 30 form a straight line, so rotate left at the grandparent, 10: 20 moves up. Then swap colors: 20 becomes black, 10 red. The same rotation an AVL tree makes.",
    LINES.line,
  );
  rec.step(
    rbFrame(m[7]!.tree, { 15: "change", 10: "focus" }),
    "Insert 15: left of 20, right of 10. Red under red again, but this time the uncle, 30, is red too. A red uncle means no rotation is needed.",
    [...LINES.place, LINES.twoReds, LINES.uncle],
  );
  rec.step(
    rbFrame(m[8]!.tree, { 10: "accent", 30: "accent", 20: "accent" }),
    "Recolor instead: parent and uncle turn black, the grandparent 20 turns red. Every path still passes the same number of blacks. If 20 now clashed with a red parent, the loop would repeat one level up.",
    LINES.recolor,
  );
  rec.step(
    rbFrame(m[9]!.tree, { 20: "change" }),
    "20 is the root, and the root is always black, so it turns black again. A recolor costs no pointer changes at all, which is why red-black trees rotate so rarely.",
    LINES.root,
  );
  rec.step(
    rbFrame(m[10]!.tree, { 25: "change" }),
    "Insert 25: right of 20, left of 30. Its parent 30 is black, so the tree is already fine.",
    [...LINES.place, LINES.twoReds],
  );
  rec.step(
    rbFrame(m[12]!.tree, { 27: "change", 25: "focus" }),
    "Insert 27: right of 25. Red under red, and the uncle (30's right side) is empty, so black. But 30, 25, 27 bend: left, then right. One rotation would just move the bend.",
    [...LINES.place, LINES.twoReds, LINES.uncle],
  );
  rec.step(
    rbFrame(m[13]!.tree, { 25: "accent", 27: "accent" }),
    "First straighten the bend: rotate left at 25. 27 moves up and 25 goes under it, so 30, 27, 25 now form a straight line.",
    LINES.bend,
  );
  rec.step(
    rbFrame(m[14]!.tree, { 25: "accent", 27: "accent", 30: "accent" }),
    "Then the straight-line fix: rotate right at 30 and swap colors. 27 becomes a black parent with two red children.",
    LINES.line,
  );
  rec.step(
    rbFrame(m[15]!.tree, { 10: "settled", 15: "settled", 20: "settled", 25: "settled", 27: "settled", 30: "settled" }),
    "Every rule holds: the root is black, no red has a red child, and every path down from 20 passes exactly two black nodes. That keeps the tree at most about twice as tall as a perfect one: O(log n).",
    LINES.root,
  );

  return rec.done();
}
