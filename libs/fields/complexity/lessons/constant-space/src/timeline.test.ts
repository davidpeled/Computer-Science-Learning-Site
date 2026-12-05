import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SAMPLE, SIZES, SLOTS, record, reverseInPlace } from "./timeline";

describe("constant space: reverse in place", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("reverses the list", () => {
    expect(reverseInPlace([...SAMPLE])).toEqual([...SAMPLE].reverse());
    expect(reverseInPlace(["x"])).toEqual(["x"]);
  });

  it("never uses more than three extra slots", () => {
    for (const { frame } of steps) expect(frame.grid!.cells.filter((c) => c.label).length).toBeLessThanOrEqual(SLOTS);
  });

  it("plots the same memory at every size and ends on the flat curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual([SAMPLE.length, ...SIZES].map((n) => [n, SLOTS]));
    expect(last.marks.three).toBe("accent");
  });

  it("shows the list reversed in the caption of the last swap", () => {
    expect(steps.some((s) => s.caption.includes([...SAMPLE].reverse().join(" ")))).toBe(true);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
