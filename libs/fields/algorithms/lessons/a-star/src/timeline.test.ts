import { describe, expect, it } from "vitest";
import { neighborsOf } from "@cs/algorithms-shared";
import { SOURCE } from "./source";
import { GOAL, guess, LINES, record, SHAPE, START } from "./timeline";

/** The true cheapest cost from every node to the goal (Bellman-Ford style relaxation). */
function trueCosts(): Record<string, number> {
  const cost: Record<string, number> = Object.fromEntries(SHAPE.nodes.map((n) => [n.id, Infinity]));
  cost[GOAL] = 0;
  for (let i = 0; i < SHAPE.nodes.length; i++)
    for (const node of SHAPE.nodes) for (const next of neighborsOf(SHAPE, node.id)) cost[node.id] = Math.min(cost[node.id]!, next.weight + cost[next.id]!);
  return cost;
}

describe("a* timeline", () => {
  it("has a guess that is admissible and consistent, so the first arrival is the cheapest", () => {
    const truth = trueCosts();
    expect(guess(GOAL)).toBe(0);
    for (const node of SHAPE.nodes) {
      expect(guess(node.id)).toBeLessThanOrEqual(truth[node.id]!);
      for (const next of neighborsOf(SHAPE, node.id)) expect(guess(node.id)).toBeLessThanOrEqual(next.weight + guess(next.id));
    }
  });

  it("finds the cheapest route to the goal", () => {
    const last = record().at(-1)!.frame;
    expect(last.badges[GOAL]).toBe("12");
    expect(Object.entries(last.edgeMarks).filter(([, mark]) => mark === "settled").map(([key]) => key).sort()).toEqual(["a-c", "c-e", "e-g"]);
    expect(trueCosts()[START]).toBe(12);
  });

  it("expands fewer places than Dijkstra would, and never finds D", () => {
    const last = record().at(-1)!.frame;
    expect(last.visited).toEqual(["a", "c", "e", "g"]);
    expect(last.badges.d).toBeUndefined();
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    for (const line of Object.values(LINES).flat()) expect(line).toBeLessThanOrEqual(count);
    for (const step of record()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
