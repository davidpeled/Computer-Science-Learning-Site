import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { recordMap, recordRun, twoColorable } from "./timeline";

describe("P: 2-coloring by breadth-first search", () => {
  const steps = recordRun();

  it("says yes for the grid, after taking every room from the queue once", () => {
    const run = twoColorable();
    expect(run.ok).toBe(true);
    expect(run.order).toEqual(["a", "b", "d", "c", "e", "f"]);
    expect(steps.at(-1)!.frame.visited).toEqual(run.order);
  });

  it("paints neighbors the opposite color of the node they came from", () => {
    const { color } = twoColorable();
    expect(color.get("a")).toBe(0);
    expect(color.get("b")).toBe(1);
    expect(color.get("d")).toBe(1);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });

  it("tells a story on the map that ends on a proven wall", () => {
    const map = recordMap();
    expect(map.at(-1)!.frame.marks.exptime).toBe("settled");
  });
});
