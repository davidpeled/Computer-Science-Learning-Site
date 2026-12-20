import { parseClause } from "@cs/logic-shared";

/**
 * The proof in the player: from p → q, q → r and p, prove r. As clauses: ¬p ∨ q, ¬q ∨ r, p, and the negated
 * goal ¬r. Each step names the two clauses it resolves (by their place in the list, derived clauses appended).
 */
export const PREMISES = [
  { clause: parseClause("¬p ∨ q"), from: "p → q" },
  { clause: parseClause("¬q ∨ r"), from: "q → r" },
  { clause: parseClause("p"), from: "p" },
  { clause: parseClause("¬r"), from: "¬r, the negated goal" },
] as const;
export const PROOF: readonly [number, number][] = [
  [0, 2],
  [4, 1],
  [5, 3],
];

/** "Your turn": prove s from p ∨ q, p → s and q → s (proof by cases). */
export const PUZZLE = ["p ∨ q", "¬p ∨ s", "¬q ∨ s", "¬s"].map(parseClause);
