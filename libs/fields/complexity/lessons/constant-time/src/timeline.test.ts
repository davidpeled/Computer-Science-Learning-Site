import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SIZES, STEPS, record } from "./timeline";

describe("constant time: newestEntry", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("costs the same at every size", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual(SIZES.map((n) => [n, STEPS]));
  });

  it("only ever marks the last entry of the log", () => {
    for (const { frame } of steps) {
      const marked = frame.grid?.cells.flatMap((cell, index) => (cell.mark ? [index] : [])) ?? [];
      if (frame.grid) expect(marked.every((index) => index === frame.grid!.cells.length - 1)).toBe(true);
    }
  });

  it("ends on the constant curve", () => {
    expect(last.marks.two).toBe("accent");
    expect(last.hidden).toEqual([]);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
