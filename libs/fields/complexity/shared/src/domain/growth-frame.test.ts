import { describe, expect, it } from "vitest";
import { ALL_CLASSES } from "./classes";
import { cells, costAt, defineChart, describeGrowth, growthFrame, halvings } from "./growth-frame";

describe("growth frame helpers", () => {
  it("builds cells with marks and labels, and refuses grids that do not fit", () => {
    expect(cells(2, "settled", (i) => String(i))).toEqual([{ label: "0", mark: "settled" }, { label: "1", mark: "settled" }]);
    expect(cells(1)).toEqual([{}]);
    expect(() => cells(65)).toThrow(/64/);
    expect(() => cells(1, undefined, () => "abcde")).toThrow(/1 to 4/);
  });

  it("checks charts", () => {
    expect(() => defineChart({ xLabel: "n", yLabel: "steps", xMax: 8, yMax: 8, curves: ALL_CLASSES })).not.toThrow();
    expect(() => defineChart({ xLabel: "n", yLabel: "steps", xMax: 8, yMax: 8, curves: [ALL_CLASSES[0]!, ALL_CLASSES[0]!] })).toThrow(/Duplicate/);
    expect(() => defineChart({ xLabel: "n", yLabel: "steps", xMax: 0, yMax: 8, curves: [] })).toThrow(/positive/);
  });

  it("orders the classes from slowest to fastest growing", () => {
    const at = (n: number) => ALL_CLASSES.map((c) => costAt(c, n));
    const values = at(16);
    expect([...values].sort((a, b) => a - b)).toEqual(values);
  });

  it("describes a step for screen readers", () => {
    const chart = defineChart({ xLabel: "n", yLabel: "steps", xMax: 8, yMax: 8, curves: ALL_CLASSES.slice(0, 2) });
    const text = describeGrowth(chart, growthFrame({ hidden: ["logarithmic"], points: [{ id: "p", n: 4, cost: 1200 }], grid: { title: "n = 4: 4 steps", cells: [] } }));
    expect(text).toContain("Curves: 1.");
    expect(text).toContain("n = 4: 1,200");
    expect(text).toContain("n = 4: 4 steps.");
  });

  it("counts halvings", () => {
    expect(halvings(16)).toBe(4);
    expect(halvings(1)).toBe(0);
  });
});
