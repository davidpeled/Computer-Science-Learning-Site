import { describe, expect, it } from "vitest";
import { crossover, recordBigO, recordLittleO } from "./timeline";

describe("big O and little o", () => {
  it("finds where a bound starts to hold for good", () => {
    expect(crossover((n) => 3 * n + 8, (n) => 4 * n)).toBe(8);
    expect(crossover((n) => 3 * n + 8, (n) => n * n)).toBe(5);
    expect(crossover((n) => 2 * n, (n) => (n * n) / 8)).toBe(16);
    expect(crossover((n) => 2 * n, (n) => n)).toBeUndefined();
    expect(crossover((n) => n * n, (n) => 4 * n, 100)).toBeUndefined();
  });

  it("puts the Big O threshold where 4n passes 3n + 8", () => {
    expect(recordBigO().find((s) => s.frame.threshold)!.frame.threshold!.n).toBe(8);
  });

  it("moves n₀ right as c shrinks", () => {
    const thresholds = recordLittleO().flatMap((s) => (s.frame.threshold ? [s.frame.threshold.n] : []));
    expect(thresholds).toEqual([2, 8, 16]);
  });
});
