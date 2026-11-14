import { createRecorder, type Timeline } from "@cs/visualization";
import { lineOf } from "@cs/data-structures-shared";
import {
  branch,
  childIds,
  defineTree,
  heightOf,
  labelOf,
  nodeMap,
  treeFrame,
  type TraversalOrder,
  type TreeSpec,
  type TreeFrame,
} from "@cs/data-structures-shared";
import { EXPRESSION_SOURCE, SOURCES } from "./source";

/** A perfect tree: every inner node has two children and all leaves are on one row. */
export const SHAPE = defineTree(
  "binary-tree",
  branch(
    "a",
    "A",
    branch("b", "B", branch("d", "D"), branch("e", "E")),
    branch("c", "C", branch("f", "F"), branch("g", "G")),
  ),
);

/** The same seven nodes in the worst arrangement: every node has only a right child, so the tree is a list. */
export const LOPSIDED = defineTree(
  "binary-tree",
  [...SHAPE.nodes].sort((x, y) => x.label.localeCompare(y.label)).reverse().reduce<TreeSpec | null>((below, node) => branch(node.id, node.label, null, below), null)!,
);

/** Nodes with a missing side, for the playground: left and right stay where they are. */
export const SPARSE = defineTree(
  "binary-tree",
  branch(
    "a",
    "A",
    branch("b", "B", branch("d", "D"), branch("e", "E", branch("g", "G"))),
    branch("c", "C", null, branch("f", "F", branch("h", "H"), branch("i", "I"))),
  ),
);

export const ORDERS: { value: TraversalOrder; label: string; name: string }[] = [
  { value: "preorder", label: "Pre-order", name: "pre-order" },
  { value: "inorder", label: "In-order", name: "in-order" },
  { value: "postorder", label: "Post-order", name: "post-order" },
  { value: "levelorder", label: "Level-order", name: "level-order" },
];

const WHAT_NEXT: Record<TraversalOrder, string> = {
  preorder: "Pre-order always visits a parent before its children. Use it to copy a tree or to print a folder structure: you list a folder before its contents.",
  inorder: "In-order visits the left subtree, then the node, then the right subtree. In a binary search tree (a later lesson) this reads the values in sorted order.",
  postorder: "Post-order visits the children before their parent. Use it when a node needs its children finished first: deleting a tree, or adding up the size of folders.",
  levelorder: "Level-order reads the tree row by row, top to bottom. It uses a queue instead of recursion, and it reaches the nodes closest to the root first.",
};

const INTRO: Record<TraversalOrder, string> = {
  preorder: "A traversal visits every node exactly once. Pre-order takes the node first, then its left subtree, then its right subtree. The visited nodes collect below the tree.",
  inorder: "In-order takes the left subtree first, then the node, then the right subtree. The node is visited in the middle, so a node has to wait while its left side is done.",
  postorder: "Post-order takes the left subtree, then the right subtree, and the node last. A node is only visited once everything below it has been.",
  levelorder: "Level-order does not recurse. It keeps a queue of nodes to visit and takes them from the front, so the tree is read one row at a time.",
};

/**
 * One traversal of SHAPE, recorded as a timeline. Marks: `focus` is the node the walk has just arrived at,
 * `change` the node being visited, `settled` the nodes visited earlier, and `accent` the nodes that are
 * waiting: the open calls up to the current node, or the queue.
 */
export function record(order: TraversalOrder): Timeline<TreeFrame> {
  return order === "levelorder" ? recordLevelOrder() : recordDepthFirst(order);
}

function recordDepthFirst(order: Exclude<TraversalOrder, "levelorder">): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const nodes = nodeMap(SHAPE);
  const source = SOURCES[order];
  const call = { root: lineOf(source, `${order}(tree)`), left: lineOf(source, `${order}(node.left)`), right: lineOf(source, `${order}(node.right)`) };
  const log = lineOf(source, "console.log");
  const label = (id: string) => labelOf(SHAPE, id);

  const path: string[] = [];
  const visited: string[] = [];

  const emit = (current: string, kind: "focus" | "change", caption: string, lines: number[]) => {
    const marks: TreeFrame["marks"] = {};
    for (const id of path) marks[id] = "accent";
    for (const id of visited) marks[id] = "settled";
    marks[current] = kind;
    rec.step(treeFrame({ marks, visited: [...visited] }), caption, lines);
  };

  rec.step(treeFrame(), INTRO[order], [lineOf(source, "const tree"), call.root]);

  const walk = (id: string, side: "root" | "left" | "right", parent?: string) => {
    const [left = null, right = null] = nodes.get(id)!.children;
    const leaf = left === null && right === null;
    const arrive =
      side === "root" ? `Start at the root, ${label(id)}.` : `Go to the ${side} child of ${label(parent!)}: ${label(id)}.`;
    const from = call[side];
    path.push(id);

    if (order === "preorder") {
      visited.push(id);
      emit(id, "change", `${arrive} Visit it now, before anything below it.${leaf ? " It has no children, so the walk goes back up." : ""}`, [from, log]);
    } else if (leaf) {
      visited.push(id);
      emit(id, "change", `${arrive} It is a leaf: there is nothing below to wait for, so visit ${label(id)}.`, [from, log]);
    } else {
      const wait = order === "inorder" ? "Do not visit it yet: its whole left subtree comes first." : "Do not visit it yet: both of its subtrees come first.";
      emit(id, "focus", `${arrive} ${wait}`, [from]);
    }

    if (left) walk(left, "left", id);

    if (order === "inorder" && !leaf) {
      visited.push(id);
      emit(id, "change", `The left subtree of ${label(id)} is finished, so visit ${label(id)} itself.${right ? " Then its right subtree." : ""}`, [log]);
    }
    if (right) walk(right, "right", id);

    if (order === "postorder" && !leaf) {
      visited.push(id);
      const last = parent === undefined ? `${label(id)} is the root, so it comes last of all.` : `Both subtrees of ${label(id)} are finished, so ${label(id)} is visited after everything below it.`;
      emit(id, "change", last, [log]);
    }
    path.pop();
  };
  walk(SHAPE.nodes[0]!.id, "root");

  const marks = Object.fromEntries(visited.map((id) => [id, "settled" as const]));
  rec.step(treeFrame({ marks, visited: [...visited] }), `Every node was visited exactly once, in this order: ${visited.map(label).join(", ")}. ${WHAT_NEXT[order]}`, [call.root]);
  return rec.done();
}

function recordLevelOrder(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const source = SOURCES.levelorder;
  const nodes = nodeMap(SHAPE);
  const label = (id: string) => labelOf(SHAPE, id);
  const lines = {
    start: lineOf(source, "levelOrder(tree)"),
    queue: lineOf(source, "const queue = [root]"),
    take: lineOf(source, "queue.shift()"),
    log: lineOf(source, "console.log"),
    left: lineOf(source, "queue.push(node.left)"),
    right: lineOf(source, "queue.push(node.right)"),
  };

  const queue = [SHAPE.nodes[0]!.id];
  const visited: string[] = [];
  const marksFor = (current?: string) => {
    const marks: TreeFrame["marks"] = {};
    for (const id of queue) marks[id] = "accent";
    for (const id of visited) marks[id] = "settled";
    if (current) marks[current] = "change";
    return marks;
  };

  rec.step(treeFrame({ marks: marksFor() }), `${INTRO.levelorder} It starts with just the root, ${label(queue[0]!)}.`, [lines.queue]);

  while (queue.length > 0) {
    const id = queue.shift()!;
    visited.push(id);
    const kids = childIds(nodes.get(id)!);
    queue.push(...kids);
    const [left, right] = nodes.get(id)!.children;
    const added = kids.length ? ` Add its ${kids.length === 2 ? "children" : "child"} ${kids.map(label).join(" and ")} to the back of the queue.` : " It is a leaf, so nothing is added.";
    const waiting = queue.length ? ` Waiting in the queue: ${queue.map(label).join(", ")}.` : " The queue is empty, so the walk is over.";
    rec.step(
      treeFrame({ marks: marksFor(id), visited: [...visited] }),
      `Take ${label(id)} from the front of the queue and visit it.${added}${waiting}`,
      [lines.take, lines.log, ...(left ? [lines.left] : []), ...(right ? [lines.right] : [])],
    );
  }

  rec.step(
    treeFrame({ marks: marksFor(), visited: [...visited] }),
    `Every node was visited exactly once, in this order: ${visited.map(label).join(", ")}. ${WHAT_NEXT.levelorder}`,
    [lines.start],
  );
  return rec.done();
}

/* ─────────────────────── The expression tree example ───────────────────── */

/** (2 + 3) * (8 - 4): numbers are leaves, operators are inner nodes. */
export const EXPRESSION = defineTree(
  "binary-tree",
  branch(
    "mul",
    "*",
    branch("add", "+", branch("n2", "2"), branch("n3", "3")),
    branch("sub", "-", branch("n8", "8"), branch("n4", "4")),
  ),
);

const APPLY: Record<string, (a: number, b: number) => number> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
};

/** Evaluating the expression tree is a post-order walk: an operator is computed after both of its operands. */
export function recordExpression(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const nodes = nodeMap(EXPRESSION);
  const label = (id: string) => labelOf(EXPRESSION, id);
  const lines = {
    expr: lineOf(EXPRESSION_SOURCE, "const expr"),
    start: lineOf(EXPRESSION_SOURCE, "evaluate(expr)"),
    leaf: lineOf(EXPRESSION_SOURCE, 'typeof node === "number"'),
    left: lineOf(EXPRESSION_SOURCE, "const left"),
    right: lineOf(EXPRESSION_SOURCE, "const right"),
    op: { "+": lineOf(EXPRESSION_SOURCE, 'node.op === "+"'), "-": lineOf(EXPRESSION_SOURCE, 'node.op === "-"'), "*": lineOf(EXPRESSION_SOURCE, "return left * right") },
  };

  const visited: string[] = [];
  const values: Record<string, number> = {};

  const state = (current?: string, operands: string[] = []): TreeFrame => {
    const marks: TreeFrame["marks"] = {};
    for (const id of visited) marks[id] = "settled";
    for (const id of operands) marks[id] = "focus";
    if (current) marks[current] = "change";
    const badges = Object.fromEntries(visited.filter((id) => childIds(nodes.get(id)!).length > 0).map((id) => [id, `= ${values[id]}`]));
    return treeFrame({ marks, badges, visited: [...visited] });
  };

  rec.step(
    state(),
    "This tree is the expression (2 + 3) * (8 - 4). Numbers are leaves and operators are inner nodes. No brackets are needed: the shape says what belongs together. To get the value of a node you need the values of both its children first, which is a post-order walk.",
    [lines.expr, lines.start],
  );

  const walk = (id: string) => {
    const [left, right] = childIds(nodes.get(id)!);
    if (left === undefined || right === undefined) {
      values[id] = Number(label(id));
      visited.push(id);
      rec.step(state(id), `${label(id)} is a leaf, a plain number. It is its own answer: ${values[id]}.`, [lines.leaf]);
      return;
    }
    walk(left);
    walk(right);
    const op = label(id);
    values[id] = APPLY[op]!(values[left]!, values[right]!);
    visited.push(id);
    rec.step(
      state(id, [left, right]),
      `Both answers are ready: ${values[left]} ${op} ${values[right]} = ${values[id]}. The ${op} node now stands for ${values[id]}.`,
      [lines.left, lines.right, lines.op[op as "+" | "-" | "*"]],
    );
  };
  walk(EXPRESSION.nodes[0]!.id);

  rec.step(
    state(),
    `The root's answer, ${values.mul}, is the value of the whole expression. Read the visited nodes in order: ${visited.map(label).join(" ")}. That is the same expression in postfix notation, exactly what a stack-based calculator reads.`,
    [lines.start],
  );
  return rec.done();
}

export const HEIGHTS = { balanced: heightOf(SHAPE, "a"), lopsided: heightOf(LOPSIDED, "a") } as const;

/** One recorded timeline per order. The type makes a missing order a compile error. */
export const TIMELINES: Record<TraversalOrder, Timeline<TreeFrame>> = {
  preorder: record("preorder"),
  inorder: record("inorder"),
  postorder: record("postorder"),
  levelorder: record("levelorder"),
};
