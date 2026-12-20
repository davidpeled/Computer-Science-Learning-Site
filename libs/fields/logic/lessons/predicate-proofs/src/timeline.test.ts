import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { checkFoLine, freeVariables, showFo, substitute, type FoFormula, type FoLine, type Term } from "./first-order";
import { BAD_TERM, GOOD_TERM, HYPOTHESES, PHI, PROOF } from "./lesson-data";
import { SUBSTITUTE_SOURCE } from "./source";
import { proofTable, recordProof, recordSubstitution, substitutionTree } from "./timeline";

const shown = new Function(`${ts.transpile(SUBSTITUTE_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn substitute;`)() as (phi: FoFormula, x: string, t: Term) => FoFormula;
const tryShown = (phi: FoFormula, x: string, t: Term) => {
  try {
    return shown(phi, x, t);
  } catch {
    return null;
  }
};

describe("substitution", () => {
  it("the code on the page agrees with the lesson's, capture included", () => {
    for (const t of [GOOD_TERM, BAD_TERM, { kind: "const", name: "0" } as Term, { kind: "var", name: "x" } as Term]) {
      const mine = substitute(PHI, "x", t);
      const theirs = tryShown(PHI, "x", t);
      expect(theirs && showFo(theirs)).toBe(mine && showFo(mine));
    }
    expect(showFo(substitute(PHI, "x", GOOD_TERM)!)).toBe("L(0,z) → ∃y L(z,y)");
    expect(substitute(PHI, "x", BAD_TERM)).toBeNull();
    expect([...freeVariables(PHI)]).toEqual(["x"]);
  });

  it("the player fits the tree and stops at the capture", () => {
    const shape = substitutionTree(PHI);
    const ids = new Set(shape.nodes.map((n) => n.id));
    const timeline = recordSubstitution(PHI, "x", [GOOD_TERM, BAD_TERM]);
    for (const step of timeline) {
      for (const id of [...Object.keys(step.frame.marks), ...Object.keys(step.frame.labels ?? {})]) expect(ids.has(id)).toBe(true);
      expect(step.line).toBeDefined();
    }
    expect(Object.values(timeline.at(-1)!.frame.marks)).toContain("change");
  });
});

describe("the proof", () => {
  it("checks line by line, and fails if Gen generalizes a free variable", () => {
    PROOF.forEach((_, i) => expect(checkFoLine(PROOF, i, HYPOTHESES)).toBeNull());
    const withFreeX: FoFormula[] = [...HYPOTHESES, { kind: "atom", pred: "P", args: [{ kind: "var", name: "x" }] }];
    expect(checkFoLine(PROOF, 7, withFreeX)).toMatch(/free in the hypothesis/);
    const badA4: FoLine[] = PROOF.map((l, i) => (i === 1 ? { ...l, why: { rule: "A4", term: { kind: "var", name: "y" } } } : l));
    expect(checkFoLine(badA4, 1, HYPOTHESES)).toMatch(/not φ\[t\/x\]/);
  });

  it("records a player that fits the table", () => {
    const timeline = recordProof(PROOF, HYPOTHESES);
    expect(timeline).toHaveLength(PROOF.length + 2);
    for (const step of timeline) checkTruthTableFrame(proofTable(PROOF), step.frame);
    expect(timeline.at(-1)!.frame.verdict?.text).toBe("Proved: ∀x (P(x) → Q(x)), ∀x P(x) ⊢ ∀x Q(x)");
  });
});
