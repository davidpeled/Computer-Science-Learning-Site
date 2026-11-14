import { describe, expect, it } from "vitest";
import { valuesOf } from "../../domain/array-frame";
import { SOURCE } from "./source";
import { LINES, record, SAMPLE } from "./timeline";

describe("bubble sort timeline", () => {
  it("ends sorted, with every item settled", () => {
    const last = record().at(-1)!.frame;
    expect(valuesOf(last)).toEqual([...SAMPLE].sort((a, b) => a - b));
    expect(Object.values(last.marks).every((mark) => mark === "settled")).toBe(true);
  });

  it("draws bubbles and keeps the same items in every step", () => {
    const steps = record();
    expect(steps.every((step) => step.frame.view === "bubbles")).toBe(true);
    const ids = steps[0]!.frame.items.map((item) => item.id).sort();
    for (const step of steps) expect(step.frame.items.map((item) => item.id).sort()).toEqual(ids);
  });

  it("stops early when a pass makes no swaps", () => {
    const steps = record([1, 2, 3, 4]);
    expect(steps.at(-1)!.caption).toMatch(/stop early/);
    expect(steps.length).toBeLessThan(12);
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
