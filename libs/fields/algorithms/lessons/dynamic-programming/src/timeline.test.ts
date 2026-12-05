import { describe, expect, it } from "vitest";
import { valuesOf } from "@cs/algorithms-shared";
import { SOURCE } from "./source";
import { bruteForce, CAPACITY, greedyPick, ITEMS, LINES, record } from "./timeline";

describe("knapsack timeline", () => {
  const steps = record();

  it("ends with the best value for every bag size, as trying every subset says", () => {
    const last = valuesOf(steps.at(-1)!.frame);
    for (let w = 0; w <= CAPACITY; w++) expect(last[w]).toBe(bruteForce(ITEMS, w).value);
  });

  it("finds 9 with B and C, where greedy by value per weight gets only 8", () => {
    expect(bruteForce().value).toBe(9);
    expect(bruteForce().picked.map((item) => item.name)).toEqual(["B", "C"]);
    expect(greedyPick().value).toBe(8);
    expect(greedyPick().picked.map((item) => item.name)).toEqual(["D", "A"]);
    expect(steps.at(-1)!.caption).toContain("is 9: B + C");
  });

  it("never lowers a bar: each one only ever improves", () => {
    for (let n = 1; n < steps.length; n++) {
      const before = valuesOf(steps[n - 1]!.frame);
      valuesOf(steps[n]!.frame).forEach((value, w) => expect(value).toBeGreaterThanOrEqual(before[w]!));
    }
  });

  it("gives other inputs the same answer as trying every subset", () => {
    const items = [
      { name: "P", weight: 2, value: 3 },
      { name: "Q", weight: 2, value: 3 },
      { name: "R", weight: 3, value: 5 },
    ];
    expect(valuesOf(record(items, 5).at(-1)!.frame)[5]).toBe(bruteForce(items, 5).value);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const line of Object.values(LINES)) expect(line).toBeLessThanOrEqual(count);
    for (const step of steps) {
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) expect(line).toBeLessThanOrEqual(count);
    }
  });
});
