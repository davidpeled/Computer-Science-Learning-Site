import { describe, expect, it } from "vitest";
import { valuesOf } from "@cs/algorithms-shared";
import { SOURCE } from "./source";
import { comparisons, LINES, record, SAMPLE } from "./timeline";

describe("quicksort timeline", () => {
  it("ends sorted", () => {
    expect(valuesOf(record().at(-1)!.frame)).toEqual([...SAMPLE].sort((a, b) => a - b));
  });

  it("sorts other inputs, including duplicates, sorted and reversed lists", () => {
    for (const input of [[3, 1, 2], [5, 5, 1, 5, 2], [4], [1, 2, 3, 4, 5], [9, 8, 7, 6, 5, 4, 3], []]) {
      expect(valuesOf(record(input).at(-1)!.frame)).toEqual([...input].sort((a, b) => a - b));
    }
  });

  it("never loses or invents an item", () => {
    const steps = record();
    const ids = steps[0]!.frame.items.map((item) => item.id).sort();
    for (const step of steps) expect(step.frame.items.map((item) => item.id).sort()).toEqual(ids);
  });

  it("never moves an item once it is settled", () => {
    const steps = record();
    for (let n = 1; n < steps.length; n++) {
      const before = steps[n - 1]!.frame;
      const now = steps[n]!.frame;
      before.items.forEach((item, index) => {
        if (before.marks[item.id] === "settled") expect(now.items[index]!.id).toBe(item.id);
      });
    }
  });

  it("puts the first pivot, 5, in its final place after the first partition", () => {
    const placed = record().find((step) => step.caption.startsWith("Every item has been compared"))!;
    expect(valuesOf(placed.frame)).toEqual([3, 1, 2, 5, 7, 8, 6]);
  });

  it("compares far more on a sorted list than on a shuffled one of the same size", () => {
    expect(comparisons(SAMPLE)).toBeLessThan(comparisons([...SAMPLE].sort((a, b) => a - b)));
    expect(comparisons([1, 2, 3, 4, 5, 6, 7])).toBe(21); // n(n-1)/2
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    for (const line of Object.values(LINES).flat()) expect(line).toBeLessThanOrEqual(count);
    for (const step of record()) {
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) expect(line).toBeLessThanOrEqual(count);
    }
  });
});
