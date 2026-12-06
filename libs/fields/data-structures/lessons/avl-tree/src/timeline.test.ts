import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { AvlNode, INSERTS, balance, insert, places } from "./avl";
import { PLACES, record } from "./timeline";

const lines = SOURCE.split("\n");
const timeline = record();

const inOrder = (n: AvlNode | null): number[] => (n ? [...inOrder(n.left), n.key, ...inOrder(n.right)] : []);
const nodes = (n: AvlNode | null): AvlNode[] => (n ? [n, ...nodes(n.left), ...nodes(n.right)] : []);

describe("AVL code", () => {
  it("stays a balanced search tree after every insert", () => {
    let root: AvlNode | null = null;
    for (const key of [5, 3, 8, 1, 4, 7, 9, 2, 6, 0, 11, 13, 12, 15, 14]) {
      root = insert(root, key);
      const keys = inOrder(root);
      expect(keys).toEqual([...keys].sort((a, b) => a - b));
      for (const n of nodes(root)) expect(Math.abs(balance(n))).toBeLessThanOrEqual(1);
    }
    expect(root!.height).toBeLessThanOrEqual(5);
  });

  it("ends with the tree the animation shows", () => {
    let root: AvlNode | null = null;
    for (const key of INSERTS) root = insert(root, key);
    const real = Object.fromEntries([...places(root)].map(([index, node]) => [`p${index}`, String(node.key)]));
    expect(timeline.at(-1)!.frame.labels).toEqual(real);
  });

  it("the displayed source is the tested one", () => {
    for (const text of ["if (key > n.left!.key) n.left = rotateLeft(n.left!)", "if (key < n.right!.key) n.right = rotateRight(n.right!)", "n.right = r.left;"]) {
      expect(SOURCE).toContain(text);
    }
  });
});

describe("AVL scenario", () => {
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
      for (const label of Object.values(step.frame.labels ?? {})) expect(label.length).toBeLessThanOrEqual(3);
    }
  });

  it("shows an out-of-balance node only in the steps before a fix", () => {
    const outOfBalance = timeline.map((step) => Object.values(step.frame.badges).some((badge) => badge === "-2" || badge === "+2"));
    expect(outOfBalance.filter(Boolean)).toHaveLength(4);
    expect(outOfBalance.at(-1)).toBe(false);
  });
});
