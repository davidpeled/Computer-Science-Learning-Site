/** The search shown beside the player. timeline.test.ts runs this exact text. */
export const GROW_SOURCE = `// Grow the tree of partial assignments one variable at a time. A branch
// dies as soon as a formula whose variables are all assigned is false.
function grow(formulas: Formula[], depth: number): Assignment[] {
  let alive: Assignment[] = [{}];
  for (let n = 1; n <= depth; n++) {
    const next: Assignment[] = [];
    for (const partial of alive) {
      for (const value of [true, false]) {
        const env = { ...partial, ["p" + n]: value };
        const dead = formulas.some((f) => decided(f, env) && !evaluate(f, env));
        if (!dead) next.push(env);
      }
    }
    alive = next; // p1 … pn: the finite part of Σ so far is satisfiable
  }
  return alive;
}`;
