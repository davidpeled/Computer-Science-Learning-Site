import { parseFormula, type Assignment } from "@cs/logic-shared";

/** The access rule the player evaluates: an admin, or the owner of a document that is not locked. */
export const RULE_TEXT = "admin ∨ (owner ∧ ¬locked)";
export const RULE = parseFormula(RULE_TEXT);
export const RULE_ENV: Assignment = { admin: false, owner: true, locked: false };

/** What "Your turn" starts with, and the formulas it suggests. */
export const SUGGESTIONS = ["admin ∨ (owner ∧ ¬locked)", "p → q", "¬(p ∧ q) ↔ ¬p ∨ ¬q", "(p → q) ∧ (q → r) → (p → r)"] as const;
