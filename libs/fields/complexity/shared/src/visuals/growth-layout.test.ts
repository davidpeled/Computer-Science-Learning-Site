import { describe, expect, it } from "vitest";
import {
  GROWTH_FNS,
  GROWTH_MAX_COLS,
  GROWTH_VIEW_H,
  GROWTH_VIEW_W,
  growthCost,
  growthFactorial,
  growthGridCols,
  growthLayout,
  growthTicks,
  growthTickText,
  growthValue,
  growthX,
  growthY,
} from "./growth-layout";

const chart = (curves: { id: string; label: string; terms: { fn: string; coef: number }[] }[], xMax = 16, yMax = 64) => ({ xMax, yMax, curves });

describe("growth functions", () => {
  it("compute every class", () => {
    expect(GROWTH_FNS.map((fn) => growthValue(fn, 8))).toEqual([1, 3, 8, 24, 64, 512, 256, 40320]);
  });

  it("treat log n as 0 below 1, so curves start at the origin", () => {
    expect(growthValue("log n", 0)).toBe(0);
    expect(growthValue("n log n", 0.5)).toBe(0);
  });

  it("give whole factorials exactly and grow smoothly between them", () => {
    expect(growthFactorial(5)).toBe(120);
    expect(growthFactorial(4.5)).toBeGreaterThan(24);
    expect(growthFactorial(4.5)).toBeLessThan(120);
  });

  it("sum terms and never go below zero", () => {
    expect(growthCost([{ fn: "n", coef: 3 }, { fn: "1", coef: 8 }], 4)).toBe(20);
    expect(growthCost([{ fn: "n^2", coef: 0.5 }, { fn: "n", coef: -0.5 }], 8)).toBe(28);
    expect(growthCost([{ fn: "n", coef: -1 }], 3)).toBe(0);
  });

  it("reject unknown functions with the list of known ones", () => {
    expect(() => growthValue("n^4", 2)).toThrow(/n\^3/);
  });
});

describe("growth layout", () => {
  it("maps the axes into the plot", () => {
    const c = chart([]);
    const layout = growthLayout(c);
    expect(growthX(c, 0)).toBe(layout.left);
    expect(growthX(c, 16)).toBe(layout.right);
    expect(growthY(c, 0)).toBe(layout.bottom);
    expect(growthY(c, 64)).toBe(layout.top);
    expect(growthY(c, 1000)).toBe(layout.top); // pinned, never above the plot
    expect(layout.width).toBe(GROWTH_VIEW_W);
    expect(layout.height).toBe(GROWTH_VIEW_H);
  });

  it("stops a curve where it leaves the top, and puts its label above that spot", () => {
    const layout = growthLayout(chart([{ id: "sq", label: "n²", terms: [{ fn: "n^2", coef: 1 }] }]));
    const [sq] = layout.curves;
    const end = sq!.d.split(" L").at(-1)!.split(" ").map(Number);
    expect(end[1]).toBeCloseTo(layout.top, 1);
    expect(end[0]).toBeCloseTo(growthX(chart([]), 8), 0); // n² reaches 64 at n = 8
    expect(sq!.anchor).toBe("middle");
    expect(sq!.labelY).toBeLessThan(layout.top);
  });

  it("puts the label of a curve that stays inside at its right end, and keeps labels apart", () => {
    const layout = growthLayout(
      chart([
        { id: "a", label: "n", terms: [{ fn: "n", coef: 1 }] },
        { id: "b", label: "n + 1", terms: [{ fn: "n", coef: 1 }, { fn: "1", coef: 1 }] },
      ]),
    );
    const [a, b] = layout.curves;
    expect(a!.anchor).toBe("start");
    expect(a!.labelX).toBeGreaterThan(layout.right);
    expect(Math.abs(a!.labelY - b!.labelY)).toBeGreaterThanOrEqual(10.9);
  });

  it("picks round ticks", () => {
    expect(growthTicks(16, 4)).toEqual([0, 5, 10, 15]);
    expect(growthTicks(64, 4)).toEqual([0, 20, 40, 60]);
    expect(growthTicks(4, 4)).toEqual([0, 1, 2, 3, 4]);
    expect(growthTickText(12000)).toBe("12k");
    expect(growthTickText(2_000_000)).toBe("2M");
  });

  it("sizes the work grid", () => {
    expect(growthGridCols(9)).toBe(3);
    expect(growthGridCols(10)).toBe(4);
    expect(growthGridCols(64, 40)).toBe(GROWTH_MAX_COLS);
    expect(growthGridCols(3, 8)).toBe(8);
  });
});
