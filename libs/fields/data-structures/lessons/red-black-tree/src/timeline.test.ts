import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { INSERTS, RedBlackTree, type RbNode } from "./rb";
import { EXPECTED, PLACES, moments, record, snapshot, rbFrame } from "./timeline";

const lines = SOURCE.split("\n");
/** The drawn places, left to right. */
const inOrderPlaces = (() => {
  const byId = new Map(PLACES.nodes.map((node) => [node.id, node]));
  const walk = (id: string | null | undefined): string[] => {
    if (!id) return [];
    const [left, right] = byId.get(id)!.children;
    return [...walk(left), id, ...walk(right)];
  };
  return walk(PLACES.nodes[0]!.id);
})();
const timeline = record();

const inOrder = (n: RbNode | null): number[] => (n ? [...inOrder(n.left), n.key, ...inOrder(n.right)] : []);
const nodes = (n: RbNode | null): RbNode[] => (n ? [n, ...nodes(n.left), ...nodes(n.right)] : []);
/** The number of black nodes on every path down from n, or -1 when two paths disagree. */
const blackHeight = (n: RbNode | null): number => {
  if (!n) return 0;
  const left = blackHeight(n.left);
  const right = blackHeight(n.right);
  if (left < 0 || left !== right) return -1;
  return left + (n.red ? 0 : 1);
};
const height = (n: RbNode | null): number => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);

describe("red-black tree code", () => {
  it("keeps every rule after every insert", () => {
    const tree = new RedBlackTree();
    const keys = [41, 38, 31, 12, 19, 8, 1, 2, 3, 4, 5, 6, 7, 50, 60, 70, 65, 64, 63];
    for (const key of keys) {
      tree.insert(key);
      const sorted = inOrder(tree.root);
      expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
      expect(tree.root!.red).toBe(false);
      for (const n of nodes(tree.root)) {
        if (n.red) expect([n.left?.red, n.right?.red]).not.toContain(true);
        for (const child of [n.left, n.right]) if (child) expect(child.parent).toBe(n);
      }
      expect(blackHeight(tree.root)).toBeGreaterThan(0);
    }
    expect(height(tree.root)).toBeLessThanOrEqual(2 * Math.log2(keys.length + 1));
  });

  it("fires the cases the captions describe, in order", () => {
    const kinds = moments().map(({ event }) => ("key" in event ? `${event.kind}:${event.key}` : event.kind));
    expect(kinds).toEqual([...EXPECTED]);
  });

  it("ends with the tree the animation shows", () => {
    const tree = new RedBlackTree();
    for (const key of INSERTS) tree.insert(key);
    const last = timeline.at(-1)!.frame;
    const real = rbFrame(snapshot(tree.root));
    expect(last.labels).toEqual(real.labels);
    expect(last.badges).toEqual(real.badges);
  });

  it("the displayed source is the tested one", () => {
    const twin = (rb: string) => rb.replace(/\s+/g, " ");
    for (const text of [
      "while (n.parent?.red)",
      "const uncle = onLeft ? g.right : g.left;",
      "if (n === (onLeft ? p.right : p.left))",
      'this.rotate(g, onLeft ? "right" : "left");',
      "for (let at = this.root; at; at = key < at.key ? at.left : at.right) parent = at;",
    ]) {
      expect(twin(SOURCE)).toContain(twin(text));
    }
  });
});

describe("red-black tree scenario", () => {
  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at real, non-blank lines of the source", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(lines[n - 1]!.trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("keeps keys in sorted order left to right in every step, and fits the kit's binary-tree limits", () => {
    const order = PLACES.nodes.map((node) => node.id);
    expect(order.length).toBeLessThanOrEqual(11);
    for (const step of timeline) {
      const shown = order.filter((id) => !step.frame.hidden.includes(id));
      for (const id of [...Object.keys(step.frame.marks), ...Object.keys(step.frame.labels ?? {})]) expect(shown).toContain(id);
      const keys = inOrderPlaces.filter((id) => shown.includes(id)).map((id) => Number(step.frame.labels![id]));
      expect(keys).toEqual([...keys].sort((a, b) => a - b));
      for (const label of Object.values(step.frame.labels ?? {})) expect(label.length).toBeLessThanOrEqual(3);
    }
  });

  it("shows two reds in a row only in the steps before a fix", () => {
    const clash = timeline.map((step) => Object.values(step.frame.marks).includes("focus"));
    expect(clash.filter(Boolean)).toHaveLength(3);
    expect(timeline.at(-1)!.frame.badges.p1).toBe("black");
  });
});
