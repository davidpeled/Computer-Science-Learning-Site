import { describe, expect, it } from "vitest";
import { checkAutomatonFrame, checkTraceFrame } from "@cs/visualization";
import { CLAUSES, difference, FACTS, factsOf, not, sat, satisfies, solve, type Fact } from "./solver";
import { LOOP_SOURCE } from "./source";
import { DISTANCE_SHAPE, recordDifference, recordSolver, SOLVER_SHAPE } from "./timeline";

describe("the solver", () => {
  it("solves the printer puzzle, and the loop on the page agrees", () => {
    const values = solve(CLAUSES)!;
    expect(values).toMatchObject({ a: 2, b: 0 });
    expect(factsOf(["q", "r", "s", "t"]).every((fact) => satisfies(fact, values))).toBe(true);
    const shown = new Function("not", `${LOOP_SOURCE}\nreturn solve;`)(not) as (clauses: string[][], sat: unknown, theory: unknown) => unknown;
    const theory = (ids: string[]) => {
      const answer = difference(factsOf(ids));
      return answer.values ? answer : { clash: answer.clash.map((fact) => fact.id) };
    };
    expect(shown(CLAUSES.map((clause) => [...clause]), sat, theory)).toEqual(values);
    expect(shown([["p"], ["r"], ["s"]], sat, theory)).toBeNull();
  });

  it("sat finds a choice exactly when there is one", () => {
    expect(sat([["p", "q"], ["¬p"], ["¬q"]])).toBeNull();
    expect(sat([["p", "q"], ["¬p"]])).toEqual(["q"]);
  });

  it("difference is right about every set of these facts and a few others", () => {
    const extra: Fact[] = [
      { id: "u", text: "a ≤ 1", left: "a", right: "0", most: 1 },
      { id: "v", text: "a ≤ b", left: "a", right: "b", most: 0 },
    ];
    const all = [...FACTS, ...extra];
    for (let mask = 0; mask < 1 << all.length; mask++) {
      const facts = all.filter((_, i) => mask & (1 << i));
      const answer = difference(facts);
      const full = (values: Record<string, number>) => ({ a: 0, b: 0, ...values });
      if (answer.values) expect(facts.every((fact) => satisfies(fact, full(answer.values)))).toBe(true);
      else {
        expect(answer.clash.reduce((sum, fact) => sum + fact.most, 0)).toBeLessThan(0);
        expect(answer.clash.every((fact) => facts.includes(fact))).toBe(true);
      }
    }
  });
});

describe("the claims in the text", () => {
  it("the clamp is right for lo ≤ hi and fails for lo = 1, hi = 0", () => {
    const clamp = (x: number, lo: number, hi: number) => {
      const x1 = x < lo ? lo : x;
      return x1 > hi ? hi : x1;
    };
    for (let x = -4; x <= 4; x++) for (let lo = -4; lo <= 4; lo++) for (let hi = lo; hi <= 4; hi++) expect(clamp(x, lo, hi) >= lo && clamp(x, lo, hi) <= hi).toBe(true);
    expect(clamp(0, 1, 0)).toBeLessThan(1);
  });

  it("the middle of two 32-bit numbers can overflow", () => {
    const [lo, hi] = [2 ** 30, 2 ** 31 - 1];
    expect(((lo + hi) | 0) / 2).toBeLessThan(lo);
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    for (const step of recordSolver()) {
      checkTraceFrame(SOLVER_SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
      if (step.line) expect(step.line).toBeLessThanOrEqual(LOOP_SOURCE.split("\n").length);
    }
    for (const step of recordDifference()) {
      checkAutomatonFrame(DISTANCE_SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
    }
  });
});
