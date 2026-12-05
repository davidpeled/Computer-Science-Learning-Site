import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SIZES, probes, record } from "./timeline";

describe("logarithmic time: binary search", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("probes log2(n) + 1 times in the worst case", () => {
    for (const n of SIZES) expect(probes(n)).toHaveLength(Math.log2(n) + 1);
  });

  it("halves the candidates every probe", () => {
    const sizes = probes(16).map(({ lo, hi }) => hi - lo + 1);
    expect(sizes).toEqual([16, 8, 4, 2, 1]);
  });

  it("plots one dot per run and ends on the log n curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual(SIZES.map((n) => [n, probes(n).length]));
    expect(last.marks.logarithmic).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
