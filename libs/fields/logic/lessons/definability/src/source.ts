/** The check shown beside the player. timeline.test.ts runs this exact text. */
export const SYMMETRY_SOURCE = `// σ is an automorphism: it maps the structure onto itself and keeps every edge.
function isAutomorphism(g: Graph, sigma: Record<string, string>): boolean {
  return g.edges.every(([u, v]) => g.adjacent(sigma[u], sigma[v]));
}

// A formula true of x is true of σ(x) too, so a definable set is never split
// by σ. A set that σ splits cannot be defined by any formula.
function preservedBy(set: Set<string>, sigma: Record<string, string>): boolean {
  for (const x of set) {
    if (!set.has(sigma[x])) return false; // σ moves x out of the set
  }
  return true;
}`;
