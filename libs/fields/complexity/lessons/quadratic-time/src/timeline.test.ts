import { describe, expect, it } from "vitest";
import { CHART, SIZES, comparisons, record } from "./timeline";
import { SOURCE } from "./source";

describe("quadratic time: hasDuplicate", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("counts every pair once", () => {
    expect(SIZES.map(comparisons)).toEqual([6, 15, 28, 120]);
    for (const n of SIZES) expect(comparisons(n)).toBe((n * (n - 1)) / 2);
  });

  it("plots one dot per run, on the exact curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual(SIZES.map((n) => [n, comparisons(n)]));
    expect(last.hidden).toEqual([]);
    expect(last.marks.quadratic).toBe("accent");
    expect(CHART.curves.map((c) => c.id)).toContain("exact");
  });

  it("fills one grid cell per comparison in the first run", () => {
    const counted = steps.filter((s) => s.frame.grid?.cells.some((c) => c.mark === "focus")).length;
    expect(counted).toBe(comparisons(SIZES[0]));
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
