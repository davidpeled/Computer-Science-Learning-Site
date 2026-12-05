import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { PRICES, SIZES, looks, record } from "./timeline";

describe("linear time: highest price", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("looks at every price once", () => {
    expect(steps.filter((s) => s.frame.grid?.cells.some((c) => c.mark === "focus"))).toHaveLength(PRICES.length);
    for (const n of SIZES) expect(looks(n)).toBe(n);
  });

  it("finds the highest price", () => {
    const grid = steps.find((s) => s.caption.startsWith("The highest"))!.frame.grid!;
    expect(grid.cells.find((c) => c.mark === "accent")?.label).toBe(String(Math.max(...PRICES)));
  });

  it("plots one dot per run and ends on the n curve", () => {
    expect(last.points.map((p) => p.n)).toEqual([PRICES.length, ...SIZES]);
    expect(last.points.every((p) => p.cost === p.n)).toBe(true);
    expect(last.marks.linear).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
