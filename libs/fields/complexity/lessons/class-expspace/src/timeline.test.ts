import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { SIZES, expand, recordExpansion, recordMap, squared } from "./timeline";

describe("EXPSPACE: expanding regular expressions with squaring", () => {
  it("doubles the expansion at every square", () => {
    for (const k of [0, ...SIZES]) expect(expand(squared(k))).toBe("a".repeat(2 ** k));
  });

  it("plots 2^k characters for k squares", () => {
    const points = recordExpansion().at(-1)!.frame.points;
    expect(points.map((p) => [p.n, p.cost])).toEqual(SIZES.map((k) => [k, 2 ** k]));
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordExpansion(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
