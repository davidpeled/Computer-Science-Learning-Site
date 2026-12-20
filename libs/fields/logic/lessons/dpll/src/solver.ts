import { literalValue, type Clause, type Literal } from "@cs/logic-shared";

/** A partial assignment: variables with no value yet are missing. */
export type Env = Readonly<Record<string, boolean>>;

export type ClauseState = "satisfied" | "conflict" | "unit" | "open";

/** What a clause says under a partial assignment: already true, already false, forcing its last literal, or open. */
export function clauseState(clause: Clause, env: Env): { state: ClauseState; unit?: Literal } {
  if (clause.some((literal) => literalValue(literal, env) === true)) return { state: "satisfied" };
  const open = clause.filter((literal) => literalValue(literal, env) === undefined);
  if (open.length === 0) return { state: "conflict" };
  if (open.length === 1) return { state: "unit", unit: open[0]! };
  return { state: "open" };
}

export type SolverEvent =
  | { kind: "decide"; name: string; value: boolean; env: Env; depth: number }
  | { kind: "unit"; clause: number; name: string; value: boolean; env: Env }
  | { kind: "conflict"; clause: number; env: Env }
  | { kind: "backtrack"; name: string; env: Env }
  | { kind: "sat"; env: Env };

/**
 * DPLL, reporting each thing it does. The same algorithm as the code shown on the page: propagate every unit
 * clause, stop on a conflict or when every clause is true, otherwise branch on the first variable in `order`
 * that has no value, true first.
 */
export function solve(clauses: readonly Clause[], order: readonly string[], onEvent?: (event: SolverEvent) => void): Env | null {
  const search = (start: Env, depth: number): Env | null => {
    let env = start;
    for (;;) {
      const index = clauses.findIndex((clause) => clauseState(clause, env).state === "unit");
      if (index < 0) break;
      const unit = clauseState(clauses[index]!, env).unit!;
      env = { ...env, [unit.name]: !unit.negated };
      onEvent?.({ kind: "unit", clause: index, name: unit.name, value: !unit.negated, env });
    }
    const conflict = clauses.findIndex((clause) => clauseState(clause, env).state === "conflict");
    if (conflict >= 0) {
      onEvent?.({ kind: "conflict", clause: conflict, env });
      return null;
    }
    if (clauses.every((clause) => clauseState(clause, env).state === "satisfied")) {
      onEvent?.({ kind: "sat", env });
      return env;
    }
    const name = order.find((candidate) => !(candidate in env))!;
    for (const value of [true, false]) {
      const next = { ...env, [name]: value };
      onEvent?.({ kind: "decide", name, value, env: next, depth });
      const found = search(next, depth + 1);
      if (found) return found;
      if (value) onEvent?.({ kind: "backtrack", name, env });
    }
    return null;
  };
  return search({}, 0);
}
