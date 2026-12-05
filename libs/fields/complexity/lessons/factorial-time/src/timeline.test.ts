import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { FIRST, SIZES, record, routes } from "./timeline";

const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));

describe("factorial time: every route", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("measures every order of the stops once", () => {
    expect(routes(3)).toEqual(["abc", "acb", "bac", "bca", "cab", "cba"]);
    for (const n of [FIRST, ...SIZES]) {
      expect(routes(n)).toHaveLength(factorial(n));
      expect(new Set(routes(n)).size).toBe(factorial(n));
    }
  });

  it("plots n! per run and ends on the n! curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual([FIRST, ...SIZES].map((n) => [n, factorial(n)]));
    expect(last.marks.factorial).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
