import { describe, expect, it } from "vitest";
import { treeEdgeMark, treeLayout, type TreeLayoutNode } from "./tree-layout";

const node = (id: string, ...children: (string | null)[]): TreeLayoutNode => ({ id, children });

describe("treeLayout: general tree", () => {
  const nodes = [node("r", "a", "b", "c"), node("a", "d", "e"), node("b"), node("c"), node("d"), node("e")];
  const layout = treeLayout(nodes, false);

  it("places every node and joins every parent to its children", () => {
    expect(Object.keys(layout.spots).sort()).toEqual(["a", "b", "c", "d", "e", "r"]);
    expect(layout.edges.map((edge) => `${edge.from}-${edge.to}`).sort()).toEqual(["a-d", "a-e", "r-a", "r-b", "r-c"]);
  });

  it("puts each depth on its own row, going down", () => {
    expect(layout.depths).toMatchObject({ r: 0, a: 1, b: 1, d: 2 });
    expect(layout.spots.a!.y).toBeGreaterThan(layout.spots.r!.y);
    expect(layout.spots.d!.y).toBeGreaterThan(layout.spots.a!.y);
    expect(layout.spots.a!.y).toBe(layout.spots.c!.y);
  });

  it("centers a parent over its first and last child, and keeps siblings in order", () => {
    const { r, a, b, c, d, e } = layout.spots;
    expect(a!.x).toBeCloseTo((d!.x + e!.x) / 2);
    expect(r!.x).toBeCloseTo((a!.x + c!.x) / 2);
    expect(a!.x).toBeLessThan(b!.x);
    expect(b!.x).toBeLessThan(c!.x);
  });

  it("never lets two nodes of a row touch, and keeps every node inside the stage", () => {
    const row = ["d", "e", "b", "c"].map((id) => layout.spots[id]!.x).sort((x, y) => x - y);
    for (let index = 1; index < row.length; index++) expect(row[index]! - row[index - 1]!).toBeGreaterThan(layout.nodeW);
    for (const spot of Object.values(layout.spots)) {
      expect(spot.x - layout.nodeW / 2).toBeGreaterThanOrEqual(0);
      expect(spot.x + layout.nodeW / 2).toBeLessThanOrEqual(100);
      expect(spot.y - layout.nodeH / 2).toBeGreaterThanOrEqual(0);
      expect(spot.y + layout.nodeH / 2).toBeLessThanOrEqual(100);
    }
  });

  it("starts each edge under its parent and ends it above its child", () => {
    for (const edge of layout.edges) {
      expect(edge.y1).toBeCloseTo(layout.spots[edge.from]!.y + layout.nodeH / 2);
      expect(edge.y2).toBeCloseTo(layout.spots[edge.to]!.y - layout.nodeH / 2);
      expect(edge.y2).toBeGreaterThan(edge.y1);
    }
  });
});

describe("treeLayout: binary tree", () => {
  // r has only a right child; its left side must stay empty.
  const layout = treeLayout([node("r", null, "b"), node("b", "c", "d"), node("c"), node("d")], true);

  it("uses the in-order position, so an empty left side leaves a gap and left stays left", () => {
    const { r, b, c, d } = layout.spots;
    expect([c!.x, b!.x, d!.x].every((x, index, all) => index === 0 || x > all[index - 1]!)).toBe(true);
    expect(r!.x).toBeLessThan(c!.x);
    expect(layout.round).toBe(true);
  });

  it("draws a node as a square circle", () => {
    // nodeW is a percent of the width and nodeH a percent of the height: equal pixels when ratio matches.
    const height = Number(layout.ratio.split("/")[1]);
    expect((layout.nodeW / 100) * 100).toBeCloseTo((layout.nodeH / 100) * height);
  });

  it("centers a lone root", () => {
    const one = treeLayout([node("r")], true);
    expect(one.spots.r!.x).toBe(50);
    expect(one.edges).toEqual([]);
  });

  it("grows taller with depth but stays within a phone-friendly ratio", () => {
    const chain = treeLayout(["a", "b", "c", "d", "e", "f", "g"].map((id, index, ids) => node(id, null, ids[index + 1] ?? null)), true);
    expect(Number(chain.ratio.split("/")[1])).toBeLessThanOrEqual(80);
    expect(Number(treeLayout([node("r")], true).ratio.split("/")[1])).toBeGreaterThanOrEqual(40);
  });
});

describe("treeEdgeMark", () => {
  it("lights an edge only when both ends share a mark, and fades it when either end is dim", () => {
    expect(treeEdgeMark("focus", "focus")).toBe("focus");
    expect(treeEdgeMark("focus", "accent")).toBeNull();
    expect(treeEdgeMark(undefined, undefined)).toBeNull();
    expect(treeEdgeMark("dim", "accent")).toBe("dim");
    expect(treeEdgeMark(undefined, "dim")).toBe("dim");
  });
});
