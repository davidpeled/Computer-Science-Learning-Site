import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { LINES, record, SAMPLE } from "./timeline";

describe("queue timeline", () => {
  it("keeps every item in exactly one place, every step", () => {
    for (const { frame } of record()) {
      const ids = [...frame.waiting, ...frame.items, ...frame.done].map((item) => item.id);
      expect(ids).toHaveLength(SAMPLE.length);
      expect(new Set(ids).size).toBe(SAMPLE.length);
    }
  });

  it("takes items out first in, first out", () => {
    const last = record().at(-1)!.frame;
    expect(last.done.map((item) => item.label)).toEqual(["A", "B"]);
    expect(last.items.map((item) => item.label)).toEqual(["C", "D"]);
  });

  it("peek changes nothing", () => {
    const steps = record();
    const peek = steps.findIndex((step) => step.caption.startsWith("peek()"));
    expect(peek).toBeGreaterThan(0);
    expect(steps[peek]!.frame.items).toEqual(steps[peek - 1]!.frame.items);
    expect(steps[peek]!.frame.done).toEqual(steps[peek - 1]!.frame.done);
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    expect(LINES.create).toBeLessThanOrEqual(count);
    for (const step of record()) {
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        expect(line).toBeGreaterThanOrEqual(1);
        expect(line).toBeLessThanOrEqual(count);
      }
    }
  });
});
