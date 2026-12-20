import { describe, expect, it } from "vitest";
import { assignments, classify, evaluate, implies, parseFormula, show, v } from "./formula";
import { AXIOMS, checkProof, deduction, instanceOf, selfImplication, type ProofLine } from "./proof";

const [p, q, r] = [v("p"), v("q"), v("r")];

describe("the Hilbert system", () => {
  it("has three axiom schemas, every instance a tautology", () => {
    for (const schema of Object.values(AXIOMS)) expect(classify(schema)).toBe("tautology");
  });

  it("matches instances and rejects non-instances", () => {
    expect(instanceOf(AXIOMS.A1, parseFormula("p → (q → p)"))).not.toBeNull();
    expect(instanceOf(AXIOMS.A1, parseFormula("p → (q → q)"))).toBeNull();
    expect(show(instanceOf(AXIOMS.A3, parseFormula("(¬q → ¬p) → (p → q)"))!["φ"]!)).toBe("q");
  });

  it("checks the proof of φ → φ, and finds a broken line", () => {
    expect(checkProof(selfImplication(p))).toBeNull();
    expect(checkProof(selfImplication(implies(p, q)))).toBeNull();
    const broken = selfImplication(p).map((line, i) => (i === 4 ? { ...line, why: { rule: "mp" as const, from: [3, 4] as [number, number] } } : line));
    expect(checkProof(broken)?.line).toBe(5);
  });

  it("turns a proof from a hypothesis into a proof of an implication (the deduction theorem)", () => {
    const hyps = [implies(p, q), implies(q, r)];
    const lines: ProofLine[] = [
      { formula: p, why: { rule: "hyp" } },
      { formula: implies(p, q), why: { rule: "hyp" } },
      { formula: q, why: { rule: "mp", from: [1, 2] } },
      { formula: implies(q, r), why: { rule: "hyp" } },
      { formula: r, why: { rule: "mp", from: [3, 4] } },
    ];
    expect(checkProof(lines, [...hyps, p])).toBeNull();
    const { proof } = deduction(lines, p);
    expect(checkProof(proof, hyps)).toBeNull();
    expect(show(proof.at(-1)!.formula)).toBe("p → r");
    // Sound: every line holds wherever the hypotheses do.
    for (const env of assignments(["p", "q", "r"])) {
      if (!hyps.every((h) => evaluate(h, env))) continue;
      for (const line of proof) expect(evaluate(line.formula, env)).toBe(true);
    }
  });
});
