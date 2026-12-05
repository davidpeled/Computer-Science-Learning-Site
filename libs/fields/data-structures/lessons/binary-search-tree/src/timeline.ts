import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { branch, defineTree, inorder, lineOf, nodeMap, treeFrame, type TreeFrame, type TreeShape, type TreeSpec } from "@cs/data-structures-shared";
import { DELETE_SOURCE, SOURCE } from "./source";

/** The keys inserted in the lesson, in order. The first seven make a perfect tree. */
export const INSERTS = [8, 4, 12, 2, 6, 10, 14, 5, 11] as const;

/** The searches the lesson plays: one key that is there, one that is not. */
export const SEARCHES = [5, 9] as const;

/** The deletes the lesson plays: a leaf, a node with one child, and the root, which has two. */
export const DELETES = [2, 10, 8] as const;

const idOf = (key: number) => `k${key}`;

/** The tree that inserting `keys` in order builds. Ids are `k<key>`, so one place per key. */
export function buildShape(keys: readonly number[]): TreeShape {
  if (keys.length === 0) throw new Error("A search tree needs at least one key.");
  const insert = (spec: TreeSpec | null, key: number): TreeSpec => {
    if (spec === null) return branch(idOf(key), String(key));
    const own = Number(spec.label);
    if (key === own) return spec;
    const [left = null, right = null] = spec.children;
    return key < own ? { ...spec, children: [insert(left, key), right] } : { ...spec, children: [left, insert(right, key)] };
  };
  return defineTree("binary-tree", keys.reduce<TreeSpec | null>(insert, null)!);
}

/** The tree the lesson works on. */
export const SHAPE = buildShape(INSERTS);

/** The same seven keys inserted in a good order and in sorted order. */
export const BALANCED = buildShape(INSERTS.slice(0, 7));
export const SORTED_CHAIN = buildShape([...INSERTS.slice(0, 7)].sort((a, b) => a - b));

/**
 * The tree as it is during a timeline: which places exist and which key each holds. Places never move;
 * a delete can copy a key into another place, which the frame shows with `labels`.
 */
class State {
  readonly keys = new Map<string, number>();
  private readonly nodes = nodeMap(SHAPE);

  constructor(present: readonly number[]) {
    for (const key of present) this.keys.set(idOf(key), key);
  }

  key(id: string): number {
    return this.keys.get(id)!;
  }

  /** The left or right child place of a place, if it exists now. */
  child(id: string, side: "left" | "right"): string | null {
    const child = this.nodes.get(id)!.children[side === "left" ? 0 : 1] ?? null;
    return child !== null && this.keys.has(child) ? child : null;
  }

  /** The places a search for `key` walks through, and whether it ended on the key. */
  walk(key: number): { path: string[]; found: boolean } {
    const path: string[] = [];
    let at: string | null = SHAPE.nodes[0]!.id;
    while (at !== null && this.keys.has(at)) {
      path.push(at);
      if (this.key(at) === key) return { path, found: true };
      at = this.child(at, key < this.key(at) ? "left" : "right");
    }
    return { path, found: false };
  }

  /** The places that exist now, in in-order: their keys read smallest to largest. */
  inOrder(): string[] {
    return inorder(SHAPE).filter((id) => this.keys.has(id));
  }

  frame(marks: Record<string, VizMark> = {}, visited: string[] = this.inOrder()): TreeFrame {
    const labels: Record<string, string> = {};
    for (const [id, key] of this.keys) if (id !== idOf(key)) labels[id] = String(key);
    return treeFrame({
      marks,
      hidden: SHAPE.nodes.map((node) => node.id).filter((id) => !this.keys.has(id)),
      visited,
      ...(Object.keys(labels).length > 0 && { labels }),
    });
  }
}

const pathMarks = (path: readonly string[], last: VizMark): Record<string, VizMark> =>
  Object.fromEntries(path.map((id, index) => [id, index === path.length - 1 ? last : "accent"]));

/** Searching for each key of SEARCHES, one comparison per step. The strip is the path. */
export function recordSearch(keys: readonly number[] = SEARCHES): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const state = new State(INSERTS);
  const lines = {
    start: lineOf(SOURCE, "let node = this.root", 1),
    loop: lineOf(SOURCE, "while (node)"),
    hit: lineOf(SOURCE, "if (key === node.key) return true"),
    step: lineOf(SOURCE, "node = key < node.key"),
    miss: lineOf(SOURCE, "return false"),
  };
  rec.step(
    state.frame({}, []),
    `A binary search tree. Every key in a node's left subtree is smaller than the node's key, and every key in its right subtree is larger. That holds at every node, not just the root.`,
    [lineOf(SOURCE, "class SearchTree")],
  );

  for (const key of keys) {
    const { path, found } = state.walk(key);
    path.forEach((id, index) => {
      const here = state.key(id);
      const sofar = path.slice(0, index + 1);
      const intro = index === 0 ? `Look for ${key}. Start at the root, ${here}. ` : "";
      if (here === key) {
        rec.step(state.frame(pathMarks(sofar, "settled"), sofar), `${intro}${here} is ${key}: found, after looking at ${sofar.length} of the ${state.keys.size} keys.`, [lines.loop, lines.hit]);
        return;
      }
      const side = key < here ? "left" : "right";
      const next = state.child(id, side);
      rec.step(
        state.frame(pathMarks(sofar, "focus"), sofar),
        `${intro}${key} is ${side === "left" ? "smaller" : "larger"} than ${here}, so it can only be on the ${side}. ${next ? `Everything on the ${side === "left" ? "right" : "left"} of ${here} is ruled out at once.` : `But ${here} has no ${side} child.`}`,
        index === 0 ? [lines.start, lines.loop, lines.step] : [lines.loop, lines.step],
      );
    });
    if (!found) {
      rec.step(
        state.frame(pathMarks(path, "focus"), path),
        `The search fell off the tree where ${key} would have to be, so ${key} is not in it. That took ${path.length} comparisons, no more than the height of the tree plus one.`,
        [lines.loop, lines.miss],
      );
    }
  }
  return rec.done();
}

/** Inserting INSERTS one by one into an empty tree. The strip shows the keys in order (an in-order walk). */
export function recordInsert(keys: readonly number[] = INSERTS): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const state = new State([]);
  const lines = {
    empty: lineOf(SOURCE, "if (!this.root)"),
    walk: [lineOf(SOURCE, "for (;;)"), lineOf(SOURCE, "const side ="), lineOf(SOURCE, "const next = node[side]"), lineOf(SOURCE, "node = next")],
    place: lineOf(SOURCE, "if (!next) return void"),
  };
  rec.step(state.frame(), "An empty tree. Each new key walks down from the root, left when it is smaller and right when it is larger, and is placed in the first empty spot it reaches.", [lineOf(SOURCE, "insert(key: number)")]);

  for (const key of keys) {
    const { path } = state.walk(key);
    state.keys.set(idOf(key), key);
    const marks = { ...pathMarks(path, "accent"), [idOf(key)]: "change" as const };
    if (path.length === 0) {
      rec.step(state.frame(marks), `Insert ${key}. The tree is empty, so ${key} becomes the root.`, [lines.empty]);
      continue;
    }
    const turns = path.map((id, index) => {
      const here = state.key(id);
      return `${index === 0 ? (key < here ? "S" : "L") : key < here ? "s" : "l"}${key < here ? "maller than" : "arger than"} ${here}, go ${key < here ? "left" : "right"}`;
    });
    const parent = state.key(path.at(-1)!);
    rec.step(
      state.frame(marks),
      `Insert ${key}. ${turns.join("; ")}. That spot is empty, so ${key} becomes the ${key < parent ? "left" : "right"} child of ${parent}. Read the strip: the keys are still in sorted order.`,
      [...lines.walk, lines.place],
    );
  }
  rec.step(
    state.frame(Object.fromEntries(state.inOrder().map((id) => [id, "settled" as const]))),
    `All ${state.keys.size} keys are in. Nothing was ever sorted, yet an in-order walk (left, node, right) reads them smallest to largest: ${state.inOrder().map((id) => state.key(id)).join(", ")}.`,
    [lineOf(SOURCE, "insert(key: number)")],
  );
  return rec.done();
}

/** Deleting each key of DELETES from the full tree: a leaf, a node with one child, then the root. */
export function recordDelete(keys: readonly number[] = DELETES): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const state = new State(INSERTS);
  const lines = {
    descend: [lineOf(DELETE_SOURCE, "if (key < node.key)"), lineOf(DELETE_SOURCE, "else if (key > node.key)")],
    noLeft: lineOf(DELETE_SOURCE, "if (!node.left)"),
    noRight: lineOf(DELETE_SOURCE, "if (!node.right)"),
    successor: [lineOf(DELETE_SOURCE, "let successor"), lineOf(DELETE_SOURCE, "while (successor.left)")],
    copy: lineOf(DELETE_SOURCE, "node.key = successor.key"),
    removeSuccessor: lineOf(DELETE_SOURCE, "node.right = remove(node.right, successor.key)"),
    call: lineOf(DELETE_SOURCE, "tree.root = remove"),
  };
  rec.step(state.frame(), "Removing a key must keep the rule: smaller on the left, larger on the right. How hard that is depends on how many children the node has.", [lines.call]);

  for (const key of keys) {
    const { path, found } = state.walk(key);
    if (!found) throw new Error(`${key} is not in the tree.`);
    const target = path.at(-1)!;
    const left = state.child(target, "left");
    const right = state.child(target, "right");
    rec.step(
      state.frame(pathMarks(path, "focus")),
      `Delete ${key}. First find it, exactly like a search: ${path.map((id) => state.key(id)).join(", ")}.`,
      [lines.call, ...lines.descend],
    );

    if (!left && !right) {
      state.keys.delete(target);
      rec.step(state.frame(), `${key} is a leaf: nothing hangs below it, so it is simply cut off. Its parent's pointer becomes null.`, [lines.noLeft]);
      continue;
    }
    if (!left || !right) {
      const child = (left ?? right)!;
      // The child moves up into the deleted node's place. In the picture places are fixed, so this is only
      // drawn honestly when the child is a leaf: then its key moves up and its old place empties.
      if (state.child(child, "left") || state.child(child, "right")) throw new Error("The lesson only lifts a leaf into a deleted node's place.");
      const lifted = state.key(child);
      state.keys.set(target, lifted);
      state.keys.delete(child);
      rec.step(
        state.frame({ [target]: "change" }),
        `${key} has only a ${left ? "left" : "right"} child, ${lifted}. Its parent can point straight at ${lifted}, which skips over ${key}. Everything below ${key} was on the same side of its parent, so the rule still holds.`,
        [left ? lines.noRight : lines.noLeft],
      );
      continue;
    }

    // Two children: the successor is the smallest key on the right, one step right and then all the way left.
    const walk = [right];
    for (let at = state.child(right, "left"); at; at = state.child(at, "left")) walk.push(at);
    const successor = walk.at(-1)!;
    const next = state.key(successor);
    rec.step(
      state.frame({ [target]: "focus", ...pathMarks(walk, "change") }),
      `${key} has two children, so no single child can take its place. Find its successor, the next key up: step right once, then go left as far as possible. That is ${next}, the smallest key larger than ${key}.`,
      [lines.noLeft, lines.noRight, ...lines.successor],
    );
    state.keys.set(target, next);
    rec.step(
      state.frame({ [target]: "change", [successor]: "focus" }),
      `Copy ${next} into ${key}'s node. It is larger than everything on the left and smaller than everything else on the right, so the rule holds. Now ${next} is in the tree twice.`,
      [lines.copy],
    );
    if (state.child(successor, "left") || state.child(successor, "right")) throw new Error("The lesson's successor must be a leaf.");
    state.keys.delete(successor);
    rec.step(
      state.frame({ [target]: "settled" }),
      `Delete the old ${next} from the right subtree. A successor never has a left child, so this is always one of the easy cases: here it is a leaf.`,
      [lines.removeSuccessor],
    );
  }
  rec.step(
    state.frame(Object.fromEntries(state.inOrder().map((id) => [id, "settled" as const]))),
    `Three deletes, three cases, and the in-order walk still reads ${state.inOrder().map((id) => state.key(id)).join(", ")}: sorted.`,
    [lines.call],
  );
  return rec.done();
}

/** The keys a frame shows in in-order, read from what the page draws. */
export function keysShown(frame: TreeFrame): number[] {
  const nodes = nodeMap(SHAPE);
  return frame.visited.map((id) => Number(frame.labels?.[id] ?? nodes.get(id)!.label));
}
