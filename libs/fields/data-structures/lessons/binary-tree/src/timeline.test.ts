import { describe, expect, it } from "vitest";
import { inorder, labelOf, levelorder, nodeMap, postorder, preorder, type TraversalOrder } from "@cs/data-structures-shared";
import { EXPRESSION_SOURCE, SOURCES } from "./source";
import { EXPRESSION, HEIGHTS, LOPSIDED, ORDERS, record, TIMELINES, recordExpression, SHAPE, SPARSE } from "./timeline";

const WALKS = { preorder, inorder, postorder, levelorder } as const;

const lineCheck = (source: string, steps: ReturnType<typeof record>) => {
  const count = source.split("\n").length;
  for (const step of steps) {
    const lines = [step.line ?? []].flat();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line).toBeGreaterThanOrEqual(1);
      expect(line).toBeLessThanOrEqual(count);
    }
  }
};

describe("binary tree timelines", () => {
  it("are binary: no node has more than two children", () => {
    for (const shape of [SHAPE, LOPSIDED, SPARSE, EXPRESSION]) {
      for (const node of shape.nodes) expect(node.children.length).toBeLessThanOrEqual(2);
    }
  });

  it.each(ORDERS.map((order) => order.value))("%s visits every node once, in the order the domain says", (order: TraversalOrder) => {
    const steps = record(order);
    const last = steps.at(-1)!.frame;
    expect(last.visited).toEqual(WALKS[order](SHAPE));
    expect(new Set(last.visited).size).toBe(SHAPE.nodes.length);
    // The strip only ever grows, one node at a time.
    for (let index = 1; index < steps.length; index++) {
      const before = steps[index - 1]!.frame.visited;
      const now = steps[index]!.frame.visited;
      expect(now.slice(0, before.length)).toEqual(before);
      expect(now.length - before.length).toBeLessThanOrEqual(1);
    }
  });

  it.each(ORDERS.map((order) => order.value))("%s marks only nodes that exist and points at real lines", (order: TraversalOrder) => {
    const steps = record(order);
    const known = nodeMap(SHAPE);
    for (const { frame } of steps) for (const id of Object.keys(frame.marks)) expect(known.has(id)).toBe(true);
    lineCheck(SOURCES[order], steps);
  });

  it("agrees with the lesson's text about the four orders", () => {
    const text = (order: TraversalOrder) => WALKS[order](SHAPE).map((id) => labelOf(SHAPE, id)).join("");
    expect(text("preorder")).toBe("ABDECFG");
    expect(text("inorder")).toBe("DBEAFCG");
    expect(text("postorder")).toBe("DEBFGCA");
    expect(text("levelorder")).toBe("ABCDEFG");
  });

  it("level-order keeps its waiting nodes in the queue marked accent", () => {
    const second = record("levelorder")[1]!.frame;
    expect(second.marks).toMatchObject({ a: "change", b: "accent", c: "accent" });
  });

  it("has a timeline for every order the lesson offers, and offers every order", () => {
    expect(ORDERS.map((order) => order.value).sort()).toEqual(Object.keys(WALKS).sort());
    for (const { value } of ORDERS) expect(TIMELINES[value].length).toBeGreaterThan(2);
  });

  it("has a lopsided tree as tall as it has nodes minus one", () => {
    expect(HEIGHTS).toEqual({ balanced: 2, lopsided: 6 });
  });
});

describe("expression timeline", () => {
  const steps = recordExpression();

  it("computes (2 + 3) * (8 - 4) = 20 and reads out the postfix form", () => {
    const last = steps.at(-1)!;
    expect(last.frame.badges.mul).toBe("= 20");
    expect(last.frame.visited.map((id) => labelOf(EXPRESSION, id)).join(" ")).toBe("2 3 + 8 4 - *");
    expect(last.caption).toContain("20");
  });

  it("shows each operator's result once both operands are visited", () => {
    expect(steps.find((step) => step.frame.badges.add === "= 5")).toBeDefined();
    expect(steps.find((step) => step.frame.badges.sub === "= 4")).toBeDefined();
    for (const { frame } of steps) {
      if (frame.badges.add) expect(frame.visited).toEqual(expect.arrayContaining(["n2", "n3", "add"]));
    }
  });

  it("points every step at a real line", () => {
    lineCheck(EXPRESSION_SOURCE, steps);
  });
});
