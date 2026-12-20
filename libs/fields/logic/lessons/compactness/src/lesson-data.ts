import { iff, not, or, v, type Formula } from "@cs/logic-shared";

/** The n-th variable, p1, p2, … */
export const pv = (n: number) => v(`p${n}`);

/**
 * The infinite set Σ = { p1 ∨ p2 } ∪ { pn ↔ ¬p(n+1) : n ≥ 1 }: "at least one of the first two holds, and
 * neighbours always differ". `sigma(n)` is the part of it that only uses p1 … pn.
 */
export function sigma(n: number): Formula[] {
  const formulas: Formula[] = n >= 2 ? [or(pv(1), pv(2))] : [];
  for (let k = 1; k < n; k++) formulas.push(iff(pv(k), not(pv(k + 1))));
  return formulas;
}

/** How deep the lesson's tree goes. */
export const DEPTH = 3;
