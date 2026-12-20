import { implies, selfImplication, v, type Formula, type ProofLine } from "@cs/logic-shared";

const [p, q, r] = [v("p"), v("q"), v("r")];

/** The first proof: ⊢ p → p, from the axioms alone. */
export const SELF_PROOF: ProofLine[] = selfImplication(p);

/** The hypotheses of the second proof, and the extra one the deduction theorem takes away. */
export const CHAIN_HYPOTHESES: Formula[] = [implies(p, q), implies(q, r)];
export const CHAIN_EXTRA: Formula = p;

/** p → q, q → r, p ⊢ r: two uses of modus ponens. */
export const CHAIN_PROOF: ProofLine[] = [
  { formula: p, why: { rule: "hyp" } },
  { formula: implies(p, q), why: { rule: "hyp" } },
  { formula: q, why: { rule: "mp", from: [1, 2] } },
  { formula: implies(q, r), why: { rule: "hyp" } },
  { formula: r, why: { rule: "mp", from: [3, 4] } },
];
