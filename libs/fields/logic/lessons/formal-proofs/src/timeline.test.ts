import ts from "typescript";
import { describe, expect, it } from "vitest";
import { AXIOMS, checkProof, checkTruthTableFrame, deduction, instanceOf, sameFormula, show, type Formula, type ProofLine } from "@cs/logic-shared";
import { CHAIN_EXTRA, CHAIN_HYPOTHESES, CHAIN_PROOF, SELF_PROOF } from "./lesson-data";
import { CHECK_SOURCE } from "./source";
import { deductionTable, proofTable, recordCheck, recordDeduction } from "./timeline";

type Line = { formula: Formula; rule: string; from?: [number, number] };
const shownCheck = new Function(
  "same",
  "instanceOf",
  "AXIOMS",
  `${ts.transpile(CHECK_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn checkProof;`,
)(sameFormula, instanceOf, AXIOMS) as (lines: Line[], hypotheses: Formula[]) => number | null;
const asShown = (lines: readonly ProofLine[]): Line[] =>
  lines.map((l) => (l.why.rule === "mp" ? { formula: l.formula, rule: "mp", from: l.why.from } : { formula: l.formula, rule: l.why.rule === "hyp" ? "hyp" : l.why.axiom }));

/** Every way to break one line: a wrong axiom name, swapped premises, or a hypothesis that is not one. */
function* broken(lines: readonly ProofLine[]): Generator<ProofLine[]> {
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i]!;
    const variants: ProofLine["why"][] =
      l.why.rule === "mp" ? [{ rule: "mp", from: [l.why.from[1], l.why.from[0]] }, { rule: "hyp" }] : [{ rule: "axiom", axiom: "A3" }, { rule: "mp", from: [1, 1] }];
    for (const why of variants) yield lines.map((old, j) => (j === i ? { ...old, why } : old));
  }
}

describe("the checker on the page", () => {
  it("agrees with the field's checker on both proofs and on every broken variant", () => {
    const cases: [ProofLine[], Formula[]][] = [
      [SELF_PROOF, []],
      [CHAIN_PROOF, [...CHAIN_HYPOTHESES, CHAIN_EXTRA]],
      [deduction(CHAIN_PROOF, CHAIN_EXTRA).proof, CHAIN_HYPOTHESES],
    ];
    for (const [lines, hyps] of cases) {
      expect(checkProof(lines, hyps)).toBeNull();
      expect(shownCheck(asShown(lines), hyps)).toBeNull();
      for (const bad of broken(lines)) expect(shownCheck(asShown(bad), hyps)).toBe(checkProof(bad, hyps)?.line ?? null);
    }
  });
});

describe("the players", () => {
  it("check p → p in five lines, every step pointing at the code", () => {
    const timeline = recordCheck(SELF_PROOF, [], "⊢ p → p");
    expect(timeline).toHaveLength(SELF_PROOF.length + 2);
    for (const step of timeline) {
      checkTruthTableFrame(proofTable(SELF_PROOF), step.frame);
      expect(step.line).toBeDefined();
    }
    expect(timeline.at(-1)!.frame.verdict?.holds).toBe(true);
  });

  it("stop at a broken line", () => {
    const bad = [...broken(SELF_PROOF)][0]!;
    const timeline = recordCheck(bad, [], "⊢ p → p");
    expect(timeline.at(-1)!.frame.verdict).toEqual({ holds: false, text: "Line 1 does not follow" });
  });

  it("rewrite the chain proof with the deduction theorem", () => {
    const timeline = recordDeduction(CHAIN_PROOF, CHAIN_HYPOTHESES, CHAIN_EXTRA);
    for (const step of timeline) {
      checkTruthTableFrame(deductionTable(CHAIN_PROOF), step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
    }
    expect(timeline.at(-1)!.frame.verdict?.text).toBe(`p → q, q → r ⊢ p → r in ${deduction(CHAIN_PROOF, CHAIN_EXTRA).proof.length} lines`);
    expect(show(deduction(CHAIN_PROOF, CHAIN_EXTRA).proof.at(-1)!.formula)).toBe("p → r");
  });
});
