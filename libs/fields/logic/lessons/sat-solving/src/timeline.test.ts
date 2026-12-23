import ts from "typescript";
import { describe, expect, it } from "vitest";
import { assignments, checkTruthTableFrame, type Assignment } from "@cs/logic-shared";
import { findUnit, isFalse, isPositive, isTrue, nameOf, solve, variablesIn, type Clause } from "./dpll";
import { IMPOSSIBLE, PACKAGE_CLAUSES } from "./lesson-data";
import { DPLL_SOURCE } from "./source";
import { clauseTable, recordDpll, recordSearch, searchNodes, searchTree } from "./timeline";

const HELPERS = { isFalse, findUnit, nameOf, isPositive, variablesIn };
const shown = new Function(...Object.keys(HELPERS), `${ts.transpile(DPLL_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn solve;`)(...Object.values(HELPERS)) as (clauses: readonly Clause[]) => Assignment | null;

const satisfies = (clauses: readonly Clause[], env: Assignment) => clauses.every((clause) => isTrue(clause, env));

/** Repeatable pseudo-random clause sets over a, b, c, d. */
function samples(count: number): Clause[][] {
  let seed = 7;
  const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
  return Array.from({ length: count }, () =>
    Array.from({ length: 3 + random(9) }, () => {
      const names = ["a", "b", "c", "d"].filter(() => random(2) === 0);
      return (names.length ? names : ["a"]).map((name) => (random(2) ? name : `¬${name}`));
    }),
  );
}

describe("the solver", () => {
  it("agrees with the code on the page, and with trying every row", () => {
    const answers = new Set<boolean>();
    for (const clauses of [PACKAGE_CLAUSES, IMPOSSIBLE, ...samples(300)]) {
      const found = solve(clauses);
      expect(shown(clauses)).toEqual(found);
      const possible = assignments(variablesIn(clauses)).some((env) => satisfies(clauses, env));
      expect(found !== null).toBe(possible);
      if (found) expect(satisfies(clauses, found)).toBe(true);
      answers.add(possible);
    }
    expect(answers.size).toBe(2);
  });

  it("installs version 1 with library b", () => {
    expect(solve(PACKAGE_CLAUSES)).toEqual({ a: false, b: true, c: false, d: true });
  });
});

describe("the players", () => {
  it("show the clauses in a table that fits, ending satisfied", () => {
    const steps = recordDpll(PACKAGE_CLAUSES);
    for (const step of steps) checkTruthTableFrame(clauseTable(PACKAGE_CLAUSES), step.frame);
    expect(steps.filter((step) => step.caption.includes("A conflict"))).toHaveLength(1);
    const last = steps.at(-1)!.frame;
    expect(last.verdict?.holds).toBe(true);
    expect(Object.values(last.notes)).toEqual(PACKAGE_CLAUSES.map(() => "true"));
  });

  it("draw the failed search: every leaf is a conflict", () => {
    const nodes = searchNodes(IMPOSSIBLE);
    for (const node of nodes) expect(node.conflict !== null).toBe(node.children.length === 0);
    const shape = searchTree(nodes);
    expect(shape.nodes).toHaveLength(nodes.length + 1);
    const steps = recordSearch(IMPOSSIBLE);
    expect(steps).toHaveLength(nodes.length + 2);
    expect(steps.at(-1)!.frame.badges.start).toBe("UNSAT");
    for (const step of steps) for (const badge of Object.values(step.frame.badges)) expect(badge.length).toBeLessThanOrEqual(8);
  });
});
