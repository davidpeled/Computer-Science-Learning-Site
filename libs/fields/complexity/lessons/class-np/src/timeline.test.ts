import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { CERTIFICATE, MAP_GRAPH, check, recordCheck, recordMap } from "./timeline";

describe("NP: checking a 3-coloring", () => {
  const steps = recordCheck();

  it("accepts the certificate after comparing every road once", () => {
    const run = check(CERTIFICATE);
    expect(run.ok).toBe(true);
    expect(run.compared).toHaveLength(MAP_GRAPH.edges.length);
    expect(steps).toHaveLength(MAP_GRAPH.edges.length + 2);
  });

  it("rejects a coloring with a clash", () => {
    expect(check({ ...CERTIFICATE, e: "red" }).ok).toBe(false);
  });

  it("uses only three colors", () => {
    expect(new Set(Object.values(CERTIFICATE)).size).toBe(3);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...steps, ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
