import { describe, expect, it } from "vitest";
import { checkAutomatonFrame, checkTraceFrame } from "@cs/visualization";
import { check, type Ltl, type Run } from "./ltl";
import { canAlwaysReturn, FIX, LINKS, movesFrom, reachRounds, SCREEN_PICTURE, SCREENS } from "./screens";
import { REACH_SOURCE } from "./source";
import { BAD_RUN, GOOD_RUN, PROMISE, recordRun, recordScreens, RUN_TABLE } from "./timeline";

/** The meaning of each operator written out over a long unrolling, to compare `check` with. */
function slow(formula: Ltl, run: Run, i: number): boolean {
  const size = run.moments.length;
  const at = (j: number) => (j < size ? j : run.back + ((j - run.back) % (size - run.back)));
  const later = Array.from({ length: 2 * size }, (_, k) => at(i + k));
  if (formula.op === "atom") return run.moments[i]!.includes(formula.name);
  if (formula.op === "not") return !slow(formula.of, run, i);
  if (formula.op === "next") return slow(formula.of, run, at(i + 1));
  if (formula.op === "eventually") return later.some((j) => slow(formula.of, run, j));
  if (formula.op === "always") return later.every((j) => slow(formula.of, run, j));
  if (formula.op === "and") return slow(formula.left, run, i) && slow(formula.right, run, i);
  if (formula.op === "implies") return !slow(formula.left, run, i) || slow(formula.right, run, i);
  const hit = later.findIndex((j) => slow(formula.right, run, j));
  return hit >= 0 && later.slice(0, hit).every((j) => slow(formula.left, run, j));
}

describe("LTL", () => {
  it("means what the table of words says, on many runs", () => {
    const [p, q]: Ltl[] = [{ op: "atom", name: "p" }, { op: "atom", name: "q" }];
    const formulas: Ltl[] = [
      { op: "until", left: p!, right: q! },
      { op: "always", of: { op: "eventually", of: p! } },
      { op: "eventually", of: { op: "always", of: p! } },
      { op: "next", of: { op: "until", left: { op: "not", of: q! }, right: p! } },
      { op: "always", of: { op: "implies", left: p!, right: { op: "eventually", of: q! } } },
    ];
    for (let word = 0; word < 256; word++) {
      const moments = [0, 1, 2, 3].map((i) => ["p", "q"].filter((_, bit) => (word >> (2 * i + bit)) & 1));
      for (let back = 0; back < 4; back++) for (const formula of formulas) expect(check(formula, { moments, back })).toEqual(moments.map((_, i) => slow(formula, { moments, back }, i)));
    }
  });

  it("holds on the first run and fails on the second", () => {
    expect(check(PROMISE, GOOD_RUN)[0]).toBe(true);
    expect(check(PROMISE, BAD_RUN)[0]).toBe(false);
  });
});

describe("CTL on the screens", () => {
  it("fails with the dead end and holds with the fix", () => {
    expect(canAlwaysReturn(["H"], LINKS)).toEqual([]);
    expect(canAlwaysReturn(["H"], [...LINKS, FIX])).toEqual([...SCREENS]);
  });

  it("matches the function on the page", () => {
    const canReach = new Function(`${REACH_SOURCE}\nreturn canReach;`)() as (goal: string[], states: readonly string[], moves: (s: string) => string[]) => Set<string>;
    for (const goal of SCREENS) expect([...canReach([goal], SCREENS, movesFrom(LINKS))].sort()).toEqual(reachRounds([goal], LINKS).flat().sort());
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    for (const step of recordRun()) {
      checkTraceFrame(RUN_TABLE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
    }
    for (const step of recordScreens()) {
      checkAutomatonFrame(SCREEN_PICTURE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
      for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(REACH_SOURCE.split("\n").length);
    }
  });
});
