/** The check shown beside the player. timeline.test.ts runs this exact text. */
export const MODEL_SOURCE = `// T has two axioms about the edge relation E:
//   (1) ∀x ∃y E(x, y)                      no vertex is alone
//   (2) ¬∃x ∃y ∃z (E(x,y) ∧ E(y,z) ∧ E(x,z))  no triangle
function checkModel(g: Graph): string {
  for (const x of g.vertices) {
    const y = g.neighbours(x)[0]; // a witness for ∃y E(x, y)
    if (y === undefined) return \`(1) fails: \${x} has no neighbour\`;
  }
  for (const [x, y] of g.edges) {
    const z = g.neighbours(x).find((z) => g.adjacent(y, z));
    if (z !== undefined) return \`(2) fails: \${x}, \${y}, \${z} are a triangle\`;
  }
  return "a model of T"; // every axiom is true in g
}`;
