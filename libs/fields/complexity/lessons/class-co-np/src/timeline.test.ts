import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { deadEnds, recordMap, recordSearch } from "./timeline";

describe("co-NP: ruling out every 3-coloring of four towns", () => {
  it("fails in every branch: 3 · 2 · 1 = 6 dead ends, always at the last town", () => {
    const ends = deadEnds();
    expect(ends).toHaveLength(6);
    expect(ends.every((end) => end.stuck === "d" && new Set(end.colors).size === 3)).toBe(true);
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordSearch(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
