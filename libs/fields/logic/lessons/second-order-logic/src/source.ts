/** The check shown beside the player. timeline.test.ts runs this exact text. */
export const REACH_SOURCE = `// "b is reachable from a", in second-order logic:
//   ∀X ((X(a) ∧ ∀u ∀v (X(u) ∧ E(u, v) → X(v))) → X(b))
// Every set X that holds a and is closed under E must hold b. The smallest
// such X decides it, and it can be built one edge at a time.
function reachable(g: Graph, a: string, b: string): boolean {
  const X = new Set([a]); // X(a)
  const queue = [a];
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const v of g.neighbours(u)) {
      if (!X.has(v)) { X.add(v); queue.push(v); } // keep X closed under E
    }
  }
  return X.has(b); // b ∉ X: this X is a counterexample to the ∀X
}`;
