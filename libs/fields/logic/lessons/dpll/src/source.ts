/** The solver shown beside the player. timeline.test.ts runs this exact text and compares it with solver.ts. */
export const DPLL_SOURCE = `type Literal = { name: string; negated: boolean };
type Clause = Literal[];
type Env = Record<string, boolean>;

const value = (l: Literal, env: Env) => (l.name in env ? env[l.name] !== l.negated : undefined);
const isTrue = (c: Clause, env: Env) => c.some((l) => value(l, env) === true);
const open = (c: Clause, env: Env) => c.filter((l) => value(l, env) === undefined);

function dpll(clauses: Clause[], order: string[], env: Env = {}): Env | null {
  for (;;) {
    const unit = clauses.find((c) => !isTrue(c, env) && open(c, env).length === 1);
    if (!unit) break;
    const l = open(unit, env)[0];
    env = { ...env, [l.name]: !l.negated }; // the clause forces it
  }
  if (clauses.some((c) => !isTrue(c, env) && open(c, env).length === 0)) return null; // conflict
  if (clauses.every((c) => isTrue(c, env))) return env; // every clause is true

  const name = order.find((n) => !(n in env))!;
  return dpll(clauses, order, { ...env, [name]: true })
      ?? dpll(clauses, order, { ...env, [name]: false }); // back up, try the other value
}`;
