import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { CLAUSES, GRAPH, REDUCED, SHOWN, cliques, recordMap, recordReduction, satisfies } from "./timeline";

describe("NP-complete: SAT reduces to Clique", () => {
  it("makes one node per literal and joins only compatible literals of different clauses", () => {
    expect(REDUCED.nodes).toHaveLength(CLAUSES.flat().length);
    expect(GRAPH.edges).toHaveLength(12);
    expect(GRAPH.edges.some((e) => [e.from, e.to].sort().join() === "a1,na2")).toBe(false);
  });

  it("has a k-clique exactly for the satisfying settings", () => {
    const found = cliques();
    expect(found).toContainEqual(SHOWN);
    for (const clique of found) {
      const values: Record<string, boolean> = {};
      for (const id of clique) {
        const spot = REDUCED.nodes.find((s) => s.id === id)!;
        values[spot.lit.name] = !spot.lit.negated;
      }
      expect(satisfies(values)).toBe(true);
    }
    // And the formula is satisfiable at all, so there must be at least one.
    expect(satisfies({ a: false, b: true, c: false })).toBe(true);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordReduction(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
