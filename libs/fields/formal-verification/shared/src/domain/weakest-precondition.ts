import { and, implies, negate, substitute, type Expr } from "./expression";
import type { Statement } from "./program";

/** Something left to prove, about numbers only: the program is gone. */
export interface Obligation {
  name: "start" | "keep" | "finish";
  given: Expr;
  prove: Expr;
}

/**
 * What must be true before `program` so that `post` is true after it, if the program ends (Dijkstra, 1975, called
 * the weakest liberal precondition). Works from the last statement to the first. A loop needs its invariant, given
 * by its line, and leaves two obligations: that the body keeps it, and that it gives what comes after the loop.
 */
export function weakestPrecondition(program: readonly Statement[], post: Expr, invariants: Readonly<Record<number, Expr>> = {}, obligations: Obligation[] = []): Expr {
  return program.reduceRight((after, statement) => {
    if (statement.kind === "assign") return substitute(after, statement.name, statement.value);
    if (statement.kind === "if") {
      const yes = weakestPrecondition(statement.then, after, invariants, obligations);
      const no = weakestPrecondition(statement.else, after, invariants, obligations);
      return and(implies(statement.test, yes), implies(negate(statement.test), no));
    }
    const invariant = invariants[statement.line];
    if (!invariant) throw new Error(`The loop on line ${statement.line} needs an invariant.`);
    obligations.push({ name: "keep", given: and(invariant, statement.test), prove: weakestPrecondition(statement.body, invariant, invariants, obligations) });
    obligations.push({ name: "finish", given: and(invariant, negate(statement.test)), prove: after });
    return invariant;
  }, post);
}

/** Everything to prove for `{pre} program {post}`: numbers only, ready for a solver. */
export function obligationsOf(pre: Expr, program: readonly Statement[], post: Expr, invariants: Readonly<Record<number, Expr>> = {}): Obligation[] {
  const rest: Obligation[] = [];
  const need = weakestPrecondition(program, post, invariants, rest);
  return [{ name: "start", given: pre, prove: need }, ...rest];
}
