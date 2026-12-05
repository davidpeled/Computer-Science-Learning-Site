import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { IDS, SIZES, peakEntries, record } from "./timeline";

describe("linear space: remembering what you have seen", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("keeps one slot per distinct id, and stops growing at the first repeat", () => {
    expect(peakEntries(IDS)).toBe(IDS.length);
    expect(peakEntries(["a", "b", "a", "c"])).toBe(2);
  });

  it("adds one slot per step in the first run", () => {
    const sizes = steps.map((s) => s.frame.grid!.cells.filter((c) => c.mark).length).slice(0, IDS.length + 1);
    expect(sizes).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it("plots n slots per run and ends on the n curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual([IDS.length, ...SIZES].map((n) => [n, n]));
    expect(last.marks.linear).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
