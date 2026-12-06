import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { COMPLETE, G_ROADS, TOWNS, TSP, cheapestTour, recordMap, recordReduction } from "./timeline";

describe("NP-hard: Hamiltonian cycle reduces to TSP", () => {
  it("prices every pair: 1 for g's roads, 2 for the rest", () => {
    expect(COMPLETE.edges).toHaveLength((TOWNS.length * (TOWNS.length - 1)) / 2);
    expect(COMPLETE.edges.filter((e) => e.weight === 1)).toHaveLength(G_ROADS.size);
  });

  it("finds a tour within the budget, made of g's roads only", () => {
    const tour = cheapestTour();
    expect(tour.cost).toBe(TSP.budget);
    tour.order.forEach((town, i) => expect(TSP.cost(town, tour.order[(i + 1) % tour.order.length]!)).toBe(1));
  });

  it("goes over budget when g has no Hamiltonian cycle", () => {
    // A star around a: no round trip can use only its roads.
    const star = new Set(["a-b", "a-c", "a-d", "a-e"]);
    const cost = (x: string, y: string) => (star.has(`${x}-${y}`) || star.has(`${y}-${x}`) ? 1 : 2);
    const order = ["a", "b", "c", "d", "e"];
    expect(order.reduce((sum, t, i) => sum + cost(t, order[(i + 1) % 5]!), 0)).toBeGreaterThan(TOWNS.length);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordReduction(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
