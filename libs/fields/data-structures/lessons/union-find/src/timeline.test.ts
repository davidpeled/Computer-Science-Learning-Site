import { describe, expect, it } from "vitest";
import { edgeKey } from "@cs/visualization";
import { KRUSKAL_SOURCE, SOURCE } from "./source";
import { FOREST_ITEMS, FOREST_UNIONS, UnionFind, kruskal } from "./union-find";
import { NETWORK, finalPointers, recordForest, recordKruskal } from "./timeline";

const forest = recordForest();
const network = recordKruskal();

describe("union-find code", () => {
  it("merges groups and answers whether two items are connected", () => {
    const groups = new UnionFind();
    for (const id of ["a", "b", "c", "d"]) groups.add(id);
    expect(groups.union("a", "b")).toBe(true);
    expect(groups.union("c", "d")).toBe(true);
    expect(groups.find("a") === groups.find("c")).toBe(false);
    expect(groups.union("b", "d")).toBe(true);
    expect(groups.find("a")).toBe(groups.find("d"));
    expect(groups.union("a", "d")).toBe(false);
  });

  it("ends with the pointers the forest animation shows", () => {
    const groups = new UnionFind();
    for (const id of FOREST_ITEMS) groups.add(id);
    const results = FOREST_UNIONS.map(([a, b]) => groups.union(a, b));
    expect(results).toEqual([true, true, true, true, true, false]);
    expect(Object.fromEntries(groups.parent)).toEqual(finalPointers());
  });

  it("the displayed source is the tested one", () => {
    for (const text of ["this.parent.set(x, root)", "[ra, rb] = [rb, ra]", "this.parent.set(rb, ra)"]) expect(SOURCE).toContain(text);
    expect(KRUSKAL_SOURCE).toContain("if (tree.length === nodes.length - 1) break");
  });
});

describe("kruskal", () => {
  const tree = kruskal(
    NETWORK.nodes.map((node) => node.id),
    NETWORK.edges.map((edge) => ({ from: edge.from, to: edge.to, weight: edge.weight! })),
  );

  it("finds a spanning tree with the lowest total cost", () => {
    expect(tree).toHaveLength(NETWORK.nodes.length - 1);
    expect(tree.reduce((sum, edge) => sum + edge.weight, 0)).toBe(16);
  });

  it("the animation takes the same roads and ends with one group", () => {
    const last = network.at(-1)!.frame;
    const settled = Object.entries(last.edgeMarks).filter(([, mark]) => mark === "settled").map(([key]) => key);
    expect(settled.sort()).toEqual(tree.map((edge) => edgeKey(edge.from, edge.to)).sort());
    expect(new Set(Object.values(last.badges)).size).toBe(1);
    expect(last.visited).toHaveLength(NETWORK.nodes.length);
  });
});

describe("scenarios", () => {
  it("are a readable length with plain captions", () => {
    for (const timeline of [forest, network]) {
      expect(timeline.length).toBeGreaterThanOrEqual(6);
      expect(timeline.length).toBeLessThanOrEqual(14);
      for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
    }
  });

  it("only point at real, non-blank lines of their source", () => {
    for (const [timeline, source] of [
      [forest, SOURCE],
      [network, KRUSKAL_SOURCE],
    ] as const) {
      const lines = source.split("\n");
      for (const step of timeline) {
        for (const n of [step.line ?? []].flat()) {
          expect(n).toBeGreaterThanOrEqual(1);
          expect(n).toBeLessThanOrEqual(lines.length);
          expect(lines[n - 1]!.trim().length, `line ${n} is blank`).toBeGreaterThan(0);
        }
      }
    }
  });

  it("the forest only marks or hides nodes and edges that exist, and never shows a message on a hidden edge", () => {
    const ids = new Set([...forest[0]!.frame.nodes.map((n) => n.id), ...forest[0]!.frame.edges.map((e) => e.id)]);
    for (const step of forest) {
      for (const id of [...Object.keys(step.frame.marks), ...(step.frame.hidden ?? [])]) expect(ids.has(id), id).toBe(true);
      for (const id of step.frame.hidden ?? []) expect(step.frame.marks[id], `${id} is marked but hidden`).toBeUndefined();
    }
  });

  it("every item points at exactly one parent in every step", () => {
    for (const step of forest) {
      const hidden = new Set(step.frame.hidden);
      const shown = step.frame.edges.filter((edge) => !hidden.has(edge.id));
      const children = shown.map((edge) => edge.from);
      expect(new Set(children).size).toBe(children.length);
    }
  });
});
