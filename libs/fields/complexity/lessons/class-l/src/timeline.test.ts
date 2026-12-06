import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SIZES, TEXT, depths, memoryBits, recordMap, recordScan } from "./timeline";

describe("L: balanced brackets in logarithmic space", () => {
  const steps = recordScan();

  it("tracks the depth the code computes and ends balanced", () => {
    expect(depths(TEXT)).toEqual([1, 2, 1, 2, 3, 2, 1, 0]);
    expect(depths("())(")).toEqual([1, 0, -1]);
  });

  it("plots memory that grows by two bits per doubling", () => {
    const points = steps.at(-1)!.frame.points.map((p) => p.cost);
    expect(points).toEqual([TEXT.length, ...SIZES].map(memoryBits));
    expect(points).toEqual([8, 10, 12, 14]);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...steps, ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
