import { describe, expect, it } from "vitest";
import { valuesOf } from "../../domain/array-frame";
import { SOURCE } from "./source";
import { LINES, record, SAMPLE } from "./timeline";

describe("merge sort timeline", () => {
  it("ends sorted", () => {
    expect(valuesOf(record().at(-1)!.frame)).toEqual([...SAMPLE].sort((a, b) => a - b));
  });

  it("sorts other inputs, including duplicates and odd lengths", () => {
    for (const input of [[3, 1, 2], [5, 5, 1, 5, 2], [4], [9, 8, 7, 6, 5, 4, 3]]) {
      expect(valuesOf(record(input).at(-1)!.frame)).toEqual([...input].sort((a, b) => a - b));
    }
  });

  it("never loses or invents an item", () => {
    const steps = record();
    const ids = steps[0]!.frame.items.map((item) => item.id).sort();
    for (const step of steps) expect(step.frame.items.map((item) => item.id).sort()).toEqual(ids);
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    const lines = Object.values(LINES).flat();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line).toBeGreaterThanOrEqual(1);
      expect(line).toBeLessThanOrEqual(count);
    }
    for (const step of record()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
