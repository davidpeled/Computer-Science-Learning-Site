import type { Assignment } from "@cs/logic-shared";

/** "a" or "¬a". */
export type Literal = string;
/** An "or" of literals. A list of clauses is their "and": CNF. */
export type Clause = readonly Literal[];

export const isPositive = (literal: Literal) => !literal.startsWith("¬");
export const nameOf = (literal: Literal) => literal.replace("¬", "");

/** The literal's value, or undefined while its variable has none. */
export const valueOf = (literal: Literal, env: Assignment): boolean | undefined => {
  const value = env[nameOf(literal)];
  return value === undefined ? undefined : value === isPositive(literal);
};

export const isTrue = (clause: Clause, env: Assignment) => clause.some((literal) => valueOf(literal, env) === true);
export const isFalse = (clause: Clause, env: Assignment) => clause.every((literal) => valueOf(literal, env) === false);
const openLiterals = (clause: Clause, env: Assignment) => clause.filter((literal) => valueOf(literal, env) === undefined);

/** The index of the first clause with one literal left and every other one false, or -1. */
export const unitClause = (clauses: readonly Clause[], env: Assignment) => clauses.findIndex((clause) => !isTrue(clause, env) && openLiterals(clause, env).length === 1);

/** The literal that such a clause forces to be true, if there is one. */
export function findUnit(clauses: readonly Clause[], env: Assignment): Literal | undefined {
  const index = unitClause(clauses, env);
  return index === -1 ? undefined : openLiterals(clauses[index]!, env)[0];
}

export const variablesIn = (clauses: readonly Clause[]) => [...new Set(clauses.flat().map(nameOf))].sort();

export const showClause = (clause: Clause) => clause.join(" ∨ ");

export type DpllEvent =
  /** `name` gets a guessed value. `second` is the other branch, after the first one failed. */
  | { kind: "guess"; name: string; value: boolean; second: boolean; env: Assignment }
  /** Clause `clause` forces a value. */
  | { kind: "forced"; name: string; value: boolean; clause: number; env: Assignment }
  /** Every literal of clause `clause` is false. */
  | { kind: "conflict"; clause: number; env: Assignment }
  | { kind: "solved"; env: Assignment };

/** DPLL, the algorithm of DPLL_SOURCE, reporting every move. A test checks that the two agree. */
export function solve(clauses: readonly Clause[], onEvent: (event: DpllEvent) => void = () => {}, start: Assignment = {}): Assignment | null {
  const env: Record<string, boolean> = { ...start };
  const report = (event: DpllEvent) => onEvent({ ...event, env: { ...event.env } });
  while (true) {
    const conflict = clauses.findIndex((clause) => isFalse(clause, env));
    if (conflict !== -1) {
      report({ kind: "conflict", clause: conflict, env });
      return null;
    }
    const clause = unitClause(clauses, env);
    if (clause === -1) break;
    const unit = findUnit(clauses, env)!;
    env[nameOf(unit)] = isPositive(unit);
    report({ kind: "forced", name: nameOf(unit), value: isPositive(unit), clause, env });
  }
  const name = variablesIn(clauses).find((variable) => !(variable in env));
  if (!name) {
    report({ kind: "solved", env });
    return env;
  }
  for (const value of [true, false]) {
    const next = { ...env, [name]: value };
    report({ kind: "guess", name, value, second: !value, env: next });
    const found = solve(clauses, onEvent, next);
    if (found) return found;
  }
  return null;
}
