import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SIZES, frames, record } from "./timeline";

describe("logarithmic space: recursive binary search", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("goes log2(n) + 2 frames deep in the worst case", () => {
    expect(frames(16)).toEqual([16, 8, 4, 2, 1, 0]);
    for (const n of SIZES) expect(frames(n)).toHaveLength(Math.log2(n) + 2);
  });

  it("never shows more frames than the deepest point", () => {
    const peak = Math.max(...steps.map((s) => s.frame.grid!.cells.filter((c) => c.mark).length));
    expect(peak).toBe(Math.log2(SIZES.at(-1)!) + 2);
  });

  it("plots the peak per run and ends on the log n curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual(SIZES.map((n) => [n, Math.log2(n) + 2]));
    expect(last.marks.logarithmic).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
