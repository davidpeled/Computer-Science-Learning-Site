import { parseFormula } from "@cs/logic-shared";

/** Modus ponens as one formula: if p implies q, and p, then q. */
export const MODUS_PONENS = parseFormula("(p → q) ∧ p → q");

/** Affirming the consequent: looks like modus ponens, and is not valid. */
export const FALLACY = parseFormula("(p → q) ∧ q → p");

/** One formula of each kind. */
export const KINDS = [parseFormula("p ∨ ¬p"), parseFormula("p ∧ ¬p"), parseFormula("p → q")] as const;

/** What "Your turn" starts with, and the formulas it suggests. */
export const SUGGESTIONS = ["(p → q) ∧ ¬q → ¬p", "p ∨ q → p", "(p ∧ q) ∧ ¬(p ∨ q)", "(p ↔ q) ↔ (q ↔ p)"] as const;
