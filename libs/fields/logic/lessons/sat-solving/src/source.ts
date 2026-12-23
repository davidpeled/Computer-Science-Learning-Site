/** The solver shown beside the player. timeline.test.ts runs this exact text. */
export const DPLL_SOURCE = `// A literal is "a" or "¬a". A clause is a list of literals: one must be true.
function solve(clauses: Clause[], start: Assignment = {}): Assignment | null {
  const env = { ...start };
  while (true) {
    if (clauses.some((c) => isFalse(c, env))) return null; // conflict
    const unit = findUnit(clauses, env); // one literal left, the rest false
    if (!unit) break;
    env[nameOf(unit)] = isPositive(unit); // forced: no choice here
  }
  const name = variablesIn(clauses).find((v) => !(v in env));
  if (!name) return env; // every variable has a value: satisfiable
  return solve(clauses, { ...env, [name]: true }) // guess true
    ?? solve(clauses, { ...env, [name]: false }); // it failed, so false
}`;
