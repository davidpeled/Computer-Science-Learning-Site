import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { LINES, record, SAMPLE } from "./timeline";

describe("bucket sort timeline", () => {
  it("ends with every value in the output, sorted", () => {
    const last = record().at(-1)!.frame;
    expect(last.output.map((item) => item.value)).toEqual([...SAMPLE].sort((a, b) => a - b));
    expect(last.input).toHaveLength(0);
    expect(last.buckets.every((bucket) => bucket.items.length === 0)).toBe(true);
  });

  it("keeps every item in exactly one place, every step", () => {
    for (const { frame } of record()) {
      const ids = [...frame.input, ...frame.buckets.flatMap((bucket) => bucket.items), ...frame.output].map((item) => item.id);
      expect(new Set(ids).size).toBe(SAMPLE.length);
      expect(ids).toHaveLength(SAMPLE.length);
    }
  });

  it("drops each value into the bucket that owns its range", () => {
    const last = record().filter((step) => step.frame.input.length === 0)[0]!.frame;
    last.buckets.forEach((bucket, index) => {
      for (const item of bucket.items) expect(Math.floor(item.value / 10)).toBe(index);
    });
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
