import { atom, exists, fimplies, forall, tc, tv, type FoFormula, type FoLine } from "./first-order";

const [x, y, z] = [tv("x"), tv("y"), tv("z")];

/** φ(x) = L(0, x) → ∃y L(x, y): "if x is above 0, something is above x". */
export const PHI: FoFormula = fimplies(atom("L", tc("0"), x), exists("y", atom("L", x, y)));

/** The two terms substituted for x: one is free for x, the other is captured. */
export const GOOD_TERM = z;
export const BAD_TERM = y;

const P = atom("P", x);
const Q = atom("Q", x);

/** ∀x (Px → Qx), ∀x Px ⊢ ∀x Qx. */
export const HYPOTHESES: FoFormula[] = [forall("x", fimplies(P, Q)), forall("x", P)];
export const PROOF: FoLine[] = [
  { formula: HYPOTHESES[0]!, why: { rule: "hyp" } },
  { formula: fimplies(HYPOTHESES[0]!, fimplies(P, Q)), why: { rule: "A4", term: x } },
  { formula: fimplies(P, Q), why: { rule: "mp", from: [1, 2] } },
  { formula: HYPOTHESES[1]!, why: { rule: "hyp" } },
  { formula: fimplies(HYPOTHESES[1]!, P), why: { rule: "A4", term: x } },
  { formula: P, why: { rule: "mp", from: [4, 5] } },
  { formula: Q, why: { rule: "mp", from: [6, 3] } },
  { formula: forall("x", Q), why: { rule: "gen", from: 7 } },
];
