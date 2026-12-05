import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { evaluate, recordEvaluation, recordMap, type Event } from "./timeline";

describe("PSPACE: evaluating a quantified formula depth-first", () => {
  it("finds the formula true, skipping the branch a false ∀ makes pointless", () => {
    const log: Event[] = [];
    expect(evaluate([], log)).toBe(true);
    const leaves = log.filter((e) => e.kind === "leave" && e.values.length === 2).map((e) => e.values.map(Number).join(""));
    expect(leaves).toEqual(["00", "10", "11"]);
  });

  it("never holds more than one root-to-leaf path in memory", () => {
    for (const step of recordEvaluation()) expect(step.frame.visited.length).toBeLessThanOrEqual(3);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordEvaluation(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
