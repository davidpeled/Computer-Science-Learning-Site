import { parseClause, type Clause } from "@cs/logic-shared";

/** Satisfiable, and the first guess is wrong: guessing p = T forces r and s, and then C4 fails. */
export const CLAUSES: Clause[] = ["p ∨ q", "¬p ∨ r", "¬r ∨ s", "¬p ∨ ¬s", "¬q ∨ r"].map(parseClause);
export const ORDER = ["p", "q", "r", "s"] as const;

/** Every combination of p and q is ruled out by one clause: unsatisfiable. */
export const UNSAT: Clause[] = ["p ∨ q", "p ∨ ¬q", "¬p ∨ q", "¬p ∨ ¬q"].map(parseClause);

/** For "Your turn": a problem where the branching order changes how much searching it takes. */
export const PUZZLE: Clause[] = ["¬q ∨ p", "¬s ∨ p ∨ q", "¬p ∨ ¬q", "¬s ∨ r ∨ q", "¬s ∨ ¬p", "¬r ∨ q"].map(parseClause);
export const ORDERS = [
  { value: "pqrs", label: "p, q, r, s" },
  { value: "srqp", label: "s, r, q, p" },
  { value: "qpsr", label: "q, p, s, r" },
] as const;
