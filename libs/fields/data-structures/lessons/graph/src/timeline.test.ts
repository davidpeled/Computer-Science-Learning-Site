import { describe, expect, it } from "vitest";
import { adjacentTo, edgeKey } from "@cs/visualization";
import { SOURCE } from "./source";
import { adjacencyMatrix, record, SHAPE } from "./timeline";

describe("graph timeline", () => {
  const steps = record();
  const built = steps.find((step) => step.caption.startsWith("All "))!.frame;

  it("ends the build with every edge in and each node's badge equal to its neighbors", () => {
    for (const edge of SHAPE.edges) expect(built.edgeMarks[edgeKey(edge.from, edge.to)]).toBe("settled");
    for (const node of SHAPE.nodes) {
      const badge = (built.badges[node.id] ?? "").split(" ").filter(Boolean).sort();
      const truth = adjacentTo(SHAPE, node.id).map((id) => SHAPE.nodes.find((n) => n.id === id)!.label).sort();
      expect(badge).toEqual(truth);
      expect(built.badges[node.id]!.length).toBeLessThanOrEqual(8);
    }
  });

  it("adds one edge per step, into both lists", () => {
    const adds = steps.filter((step) => Object.values(step.frame.edgeMarks).includes("change"));
    expect(adds).toHaveLength(SHAPE.edges.length);
    for (const step of adds) expect(Object.values(step.frame.marks).filter((mark) => mark === "change")).toHaveLength(2);
  });

  it("answers the questions the way the graph says", () => {
    const text = steps.map((step) => step.caption).join("\n");
    expect(text).toContain("Who are D's friends? Read D's list and you have them: B, E, F.");
    expect(text).toMatch(/Are A and E friends\?.*no\./);
    expect(text).toMatch(/Are B and C friends\?.*yes/);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) {
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) expect(line).toBeLessThanOrEqual(count);
    }
  });
});

describe("adjacency matrix", () => {
  it("is symmetric with one 1 per edge end", () => {
    const m = adjacencyMatrix();
    m.forEach((row, r) => row.forEach((cell, c) => expect(cell).toBe(m[c]![r])));
    expect(m.flat().reduce((a, b) => a + b, 0)).toBe(SHAPE.edges.length * 2);
  });
});
