import { describe, expect, it } from "vitest";
import { childIds, nodeMap, parentMap } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { record, SHAPE } from "./timeline";

describe("tree timeline", () => {
  it("is a real tree: one root, and every other node has exactly one parent", () => {
    const parents = parentMap(SHAPE);
    expect(parents.size).toBe(SHAPE.nodes.length);
    expect([...parents.values()].filter((parent) => parent === null)).toHaveLength(1);
    const counted = SHAPE.nodes.flatMap(childIds);
    expect(counted).toHaveLength(SHAPE.nodes.length - 1);
  });

  it("only marks, hides and labels nodes that exist", () => {
    const known = nodeMap(SHAPE);
    for (const { frame } of record()) {
      for (const id of [...Object.keys(frame.marks), ...frame.hidden, ...Object.keys(frame.badges)]) expect(known.has(id)).toBe(true);
    }
  });

  it("builds the tree before it describes it: nothing is hidden after step 4", () => {
    const steps = record();
    expect(steps[0]!.frame.hidden).toHaveLength(SHAPE.nodes.length - 1);
    for (const step of steps.slice(3)) expect(step.frame.hidden).toEqual([]);
  });

  it("shows depth 3 for button and height 3 for the root", () => {
    const steps = record();
    expect(steps.find((step) => step.frame.badges.button === "3" && step.frame.badges.root === "0")).toBeDefined();
    expect(steps.find((step) => step.frame.badges.root === "3" && step.frame.badges.button === "0")).toBeDefined();
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    for (const step of record()) {
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        expect(line).toBeGreaterThanOrEqual(1);
        expect(line).toBeLessThanOrEqual(count);
      }
    }
  });
});
