import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { CARDS, SIZES, TOTAL, combinations, record } from "./timeline";

describe("exponential time: subset sum", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("checks every combination when none works", () => {
    const tried = combinations(CARDS, TOTAL);
    expect(tried.map((c) => c.used)).toEqual(["abc", "ab", "ac", "a", "bc", "b", "c", ""]);
    expect(tried.every((c) => c.sum !== TOTAL)).toBe(true);
  });

  it("stops as soon as one works", () => {
    expect(combinations(CARDS, 30).map((c) => c.used)).toEqual(["abc", "ab", "ac", "a", "bc"]);
  });

  it("plots 2^n combinations per run and ends on the 2ⁿ curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual([CARDS.length, ...SIZES].map((n) => [n, 2 ** n]));
    expect(last.marks.exponential).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
