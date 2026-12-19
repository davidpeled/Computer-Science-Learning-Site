import ts from "typescript";
import { describe, expect, it } from "vitest";
import { TREE_LABEL_MAX, TREE_MAX_LEAVES, TREE_MAX_NODES } from "@cs/visualization";
import { assignments, clauseHolds, clauseVariables, parseClause, showClause, type Clause } from "@cs/logic-shared";
import { PREMISES, PROOF, PUZZLE } from "./lesson-data";
import { resolve, whyNot } from "./resolve";
import { RESOLVE_SOURCE } from "./source";
import { buildProof, recordProof } from "./timeline";

const shownResolve = new Function(`${ts.transpile(RESOLVE_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn resolve;`)() as (a: Clause, b: Clause) => Clause | null;
const CLAUSES = PREMISES.map((premise) => premise.clause);
const satisfiable = (clauses: readonly Clause[]) => assignments(clauseVariables(clauses)).some((env) => clauses.every((clause) => clauseHolds(clause, env)));

describe("the rule", () => {
  const pairs = ["p ∨ q", "¬p ∨ r", "¬q ∨ s", "p", "¬p", "¬p ∨ ¬q", "q ∨ ¬r ∨ p", "¬s"].map(parseClause);

  it("matches the code on the page, and only cancels a single clash", () => {
    for (const a of pairs) for (const b of pairs) expect(shownResolve([...a], [...b])).toEqual(resolve(a, b)?.clause ?? null);
    expect(resolve(parseClause("p ∨ q"), parseClause("¬p ∨ ¬q"))).toBeNull();
    expect(whyNot(parseClause("p ∨ q"), parseClause("¬p ∨ ¬q"))).toMatch(/2 variables/);
    expect(whyNot(parseClause("p"), parseClause("q"))).toMatch(/does not apply/);
  });

  it("is sound: every assignment that satisfies both clauses satisfies the resolvent", () => {
    for (const a of pairs)
      for (const b of pairs) {
        const result = resolve(a, b);
        if (!result) continue;
        for (const env of assignments(clauseVariables([a, b]))) if (clauseHolds(a, env) && clauseHolds(b, env)) expect(clauseHolds(result.clause, env)).toBe(true);
      }
  });
});

describe("the proof", () => {
  it("ends in the empty clause, from clauses that really are unsatisfiable", () => {
    const proof = buildProof(CLAUSES, PROOF);
    expect(proof.clauses.map((clause) => showClause(clause))).toEqual(["¬p ∨ q", "¬q ∨ r", "p", "¬r", "q", "r", "□"]);
    expect(satisfiable(CLAUSES)).toBe(false);
    expect(satisfiable(PUZZLE)).toBe(false);
  });

  it("fits the tree and names only its nodes", () => {
    const { shape } = buildProof(CLAUSES, PROOF);
    const ids = new Set(shape.nodes.map((node) => node.id));
    expect(shape.nodes.length).toBeLessThanOrEqual(TREE_MAX_NODES);
    expect(shape.nodes.filter((node) => node.children.length === 0).length).toBeLessThanOrEqual(TREE_MAX_LEAVES);
    for (const node of shape.nodes) expect(node.label.length).toBeLessThanOrEqual(TREE_LABEL_MAX);
    const timeline = recordProof(CLAUSES, PROOF, "r");
    expect(timeline).toHaveLength(8);
    for (const { frame, caption, line } of timeline) {
      for (const id of [...Object.keys(frame.marks), ...frame.hidden, ...Object.keys(frame.badges)]) expect(ids.has(id), id).toBe(true);
      expect(caption).not.toMatch(/undefined|NaN/);
      expect(line).toBeDefined();
    }
    expect([...timeline[0]!.frame.hidden].sort()).toEqual(["c4", "c5", "c6"]);
  });
});
