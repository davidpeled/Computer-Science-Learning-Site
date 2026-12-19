import ts from "typescript";
import { describe, expect, it } from "vitest";
import { TREE_LABEL_MAX, TREE_MAX_LEAVES, TREE_MAX_NODES } from "@cs/visualization";
import { assignments, checkTruthTableFrame, clauseHolds, clauseVariables, parseClause, type Clause } from "@cs/logic-shared";
import { CLAUSES, ORDER, ORDERS, PUZZLE, UNSAT } from "./lesson-data";
import { solve, type Env } from "./solver";
import { DPLL_SOURCE } from "./source";
import { recordDpll } from "./timeline";

const shownDpll = new Function(`${ts.transpile(DPLL_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn dpll;`)() as (clauses: Clause[], order: string[]) => Env | null;
const brute = (clauses: readonly Clause[]) => assignments(clauseVariables(clauses)).some((env) => clauses.every((clause) => clauseHolds(clause, env)));

/** A few hundred small random problems, from a fixed seed. */
function* randomProblems(): Generator<Clause[]> {
  let seed = 7;
  const next = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31), seed / 2 ** 31);
  for (let i = 0; i < 300; i++) {
    const count = 2 + Math.floor(next() * 7);
    yield Array.from({ length: count }, () =>
      Array.from({ length: 1 + Math.floor(next() * 3) }, () => ({ name: "pqrs"[Math.floor(next() * 4)]!, negated: next() < 0.5 })),
    );
  }
}

describe("the solver", () => {
  it("agrees with a truth table, and with the code shown on the page", () => {
    for (const clauses of [CLAUSES, UNSAT, PUZZLE, ...randomProblems()]) {
      const order = clauseVariables(clauses);
      const found = solve(clauses, order);
      expect(found !== null).toBe(brute(clauses));
      if (found) for (const clause of clauses) expect(clause.some((l) => found[l.name] === !l.negated)).toBe(true);
      expect(shownDpll(clauses.map((c) => [...c]), order)).toEqual(found);
    }
  });

  it("solves the lesson's clauses after one wrong guess", () => {
    expect(solve(CLAUSES, ORDER)).toEqual({ p: false, q: true, r: true, s: true });
    expect(solve(UNSAT, ["p", "q"])).toBeNull();
    expect(parseClause("¬p ∨ r")).toEqual([{ name: "p", negated: true }, { name: "r", negated: false }]);
  });
});

describe("the players", () => {
  const runs = [recordDpll(CLAUSES, ORDER), recordDpll(UNSAT, ["p", "q"]), ...ORDERS.map((order) => recordDpll(PUZZLE, order.value.split("")))];

  it("fit the tree and the table on every step", () => {
    for (const run of runs) {
      const ids = new Set(run.tree.nodes.map((node) => node.id));
      expect(run.tree.nodes.length).toBeLessThanOrEqual(TREE_MAX_NODES);
      expect(run.tree.nodes.filter((node) => node.children.length === 0).length).toBeLessThanOrEqual(TREE_MAX_LEAVES);
      for (const node of run.tree.nodes) expect(node.label.length).toBeLessThanOrEqual(TREE_LABEL_MAX);
      for (const { frame, caption, line } of run.timeline) {
        checkTruthTableFrame(run.table, frame.clauses);
        for (const id of [...Object.keys(frame.tree.marks), ...frame.tree.hidden, ...Object.keys(frame.tree.badges)]) expect(ids.has(id), id).toBe(true);
        expect(caption).not.toMatch(/undefined|NaN/);
        expect(line).toBeDefined();
      }
    }
  });

  it("show the wrong guess, the conflict and the answer", () => {
    const captions = runs[0]!.timeline.map((step) => step.caption);
    expect(captions.some((caption) => caption.startsWith("Conflict: every literal of C4"))).toBe(true);
    expect(runs[0]!.timeline.at(-1)!.frame.clauses.verdict).toEqual({ holds: true, text: "Satisfiable: p = F, q = T, r = T, s = T" });
    expect(runs[1]!.timeline.at(-1)!.frame.clauses.verdict?.holds).toBe(false);
  });

  it("differ in effort between orders in Your turn", () => {
    const conflicts = runs.slice(2).map((run) => run.timeline.filter((step) => step.caption.startsWith("Conflict")).length);
    expect(conflicts).toEqual([0, 3, 1]);
  });
});
