import { and, not, or, v, type Assignment, type Formula } from "./formula";

/**
 * Clauses: the input of SAT solvers and resolution. A literal is a variable or its negation, a clause is an
 * "or" of literals, and a formula in CNF is an "and" of clauses.
 */
export interface Literal {
  name: string;
  negated: boolean;
}

export type Clause = readonly Literal[];

/** "p", "¬q". */
export const showLiteral = (literal: Literal) => `${literal.negated ? "¬" : ""}${literal.name}`;

/** "p ∨ ¬q", or "□" for the empty clause, which can never be true. Compact drops the spaces, for tree nodes. */
export function showClause(clause: Clause, compact = false): string {
  if (clause.length === 0) return "□";
  return clause.map(showLiteral).join(compact ? "∨" : " ∨ ");
}

/** "(p ∨ q) ∧ (¬p ∨ r)". */
export const showClauses = (clauses: readonly Clause[]) => clauses.map((clause) => (clause.length > 1 ? `(${showClause(clause)})` : showClause(clause))).join(" ∧ ");

/** Reads a clause written as "p ∨ ¬q" (or "p | !q", or "p, ¬q"). "□" or "" is the empty clause. */
export function parseClause(text: string): Clause {
  const trimmed = text.trim();
  if (trimmed === "" || trimmed === "□") return [];
  return trimmed.split(/\s*(?:∨|\||,)\s*/).map((part) => {
    const negated = /^[¬!~]/.test(part);
    const name = negated ? part.slice(1).trim() : part;
    if (!/^[A-Za-z][A-Za-z0-9_]*$/.test(name)) throw new Error(`"${part}" is not a literal.`);
    return { name, negated };
  });
}

/** The clauses in alphabetical order of their variables, as a solver would list them. */
export function clauseVariables(clauses: readonly Clause[]): string[] {
  return [...new Set(clauses.flatMap((clause) => clause.map((literal) => literal.name)))].sort();
}

/** The literal's value under a (possibly partial) assignment, or undefined when its variable has none yet. */
export function literalValue(literal: Literal, env: Readonly<Record<string, boolean | undefined>>): boolean | undefined {
  const value = env[literal.name];
  return value === undefined ? undefined : value !== literal.negated;
}

/** True when some literal of the clause is true. */
export const clauseHolds = (clause: Clause, env: Assignment) => clause.some((literal) => literalValue(literal, env) === true);

/** The same clauses as a formula, so a lesson can evaluate or tabulate them. */
export function clausesToFormula(clauses: readonly Clause[]): Formula {
  const literal = (l: Literal) => (l.negated ? not(v(l.name)) : v(l.name));
  const clause = (c: Clause): Formula => (c.length === 0 ? { kind: "const", value: false } : c.map(literal).reduce((left, right) => or(left, right)));
  if (clauses.length === 0) return { kind: "const", value: true };
  return clauses.map(clause).reduce((left, right) => and(left, right));
}

/** Two literals that cannot both be true: p and ¬p. */
export const complementary = (a: Literal, b: Literal) => a.name === b.name && a.negated !== b.negated;
