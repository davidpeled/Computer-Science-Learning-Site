import { complementary, showClause, type Clause, type Literal } from "@cs/logic-shared";

/** The pairs of literals that cancel between two clauses: p in one, ¬p in the other. */
export function clashes(a: Clause, b: Clause): Literal[] {
  return a.filter((x) => b.some((y) => complementary(x, y)));
}

/**
 * The resolution rule: from a ∨ x and b ∨ ¬x, conclude a ∨ b. Exactly one variable must cancel. With two, the
 * result would contain p ∨ ¬p and say nothing, and with none the rule does not apply: both return null.
 */
export function resolve(a: Clause, b: Clause): { on: Literal; clause: Clause } | null {
  const pairs = clashes(a, b);
  if (pairs.length !== 1) return null;
  const on = pairs[0]!;
  const clause: Literal[] = [];
  const add = (literal: Literal) => {
    if (!clause.some((kept) => kept.name === literal.name && kept.negated === literal.negated)) clause.push(literal);
  };
  for (const literal of a) if (literal.name !== on.name) add(literal);
  for (const literal of b) if (literal.name !== on.name) add(literal);
  return { on, clause };
}

/** Why two clauses cannot be resolved, for "Your turn". */
export function whyNot(a: Clause, b: Clause): string | null {
  const pairs = clashes(a, b);
  if (pairs.length === 1) return null;
  if (pairs.length === 0) return `${showClause(a)} and ${showClause(b)} have no variable that appears plain in one and negated in the other, so the rule does not apply.`;
  return `${showClause(a)} and ${showClause(b)} clash on ${pairs.length} variables. Cancelling one would leave the other as x ∨ ¬x, which is always true and proves nothing.`;
}

/** Two clauses with the same literals, in any order. */
export const sameClause = (a: Clause, b: Clause) => a.length === b.length && a.every((x) => b.some((y) => x.name === y.name && x.negated === y.negated));
