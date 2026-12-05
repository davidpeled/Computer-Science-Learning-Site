import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SAMPLE, SIZES, levels, moves, record, scrambled } from "./timeline";

describe("linearithmic time: merge sort", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("moves every item once per level: n log2 n moves for powers of two", () => {
    for (const n of [SAMPLE.length, ...SIZES]) expect(moves(scrambled(n))).toBe(n * Math.log2(n));
    expect(moves(SAMPLE)).toBe(24);
  });

  it("ends the levels with the sorted list", () => {
    expect(levels(SAMPLE).at(-1)).toEqual([...SAMPLE].sort((a, b) => a - b));
    expect(levels(SAMPLE)).toHaveLength(Math.log2(SAMPLE.length) + 1);
  });

  it("scrambles without losing items", () => {
    expect([...scrambled(16)].sort((a, b) => a - b)).toEqual(Array.from({ length: 16 }, (_, i) => i));
  });

  it("plots one dot per run and ends on the n log n curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual([[8, 24], [16, 64], [32, 160]]);
    expect(last.marks.linearithmic).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
