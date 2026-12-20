import { parseFormula } from "@cs/logic-shared";

/** De Morgan's law, checked row by row. */
export const DE_MORGAN = { left: parseFormula("¬(p ∧ q)"), right: parseFormula("¬p ∨ ¬q") } as const;

/** The formula read off its table as DNF and CNF: "p implies q, and q implies r". */
export const READ_OFF = parseFormula("(p → q) ∧ (q → r)");

/** The formula rewritten into CNF pass by pass. */
export const REWRITE = parseFormula("¬(p ∧ q) → r");

/** What "Your turn" starts with, and the pairs it suggests. */
export const SUGGESTIONS: readonly (readonly [string, string])[] = [
  ["¬(p ∨ q)", "¬p ∧ ¬q"],
  ["p → q", "q → p"],
  ["p ∧ (q ∨ r)", "(p ∧ q) ∨ (p ∧ r)"],
  ["p → (q → r)", "(p ∧ q) → r"],
];
