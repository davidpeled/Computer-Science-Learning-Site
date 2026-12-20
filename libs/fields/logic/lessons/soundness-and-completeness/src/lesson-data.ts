import { implies, not, v, type Formula, type ProofLine } from "@cs/logic-shared";

const [p, q, r] = [v("p"), v("q"), v("r")];

/** The proof checked for soundness: p → q, q → r, p ⊢ r. */
export const HYPOTHESES: Formula[] = [p, implies(p, q), implies(q, r)];
export const PROOF: ProofLine[] = [
  { formula: p, why: { rule: "hyp" } },
  { formula: implies(p, q), why: { rule: "hyp" } },
  { formula: q, why: { rule: "mp", from: [1, 2] } },
  { formula: implies(q, r), why: { rule: "hyp" } },
  { formula: r, why: { rule: "mp", from: [3, 4] } },
];

/** The tautology Kalmár's argument proves: contraposition. */
export const TAUTOLOGY: Formula = implies(implies(p, q), implies(not(q), not(p)));
