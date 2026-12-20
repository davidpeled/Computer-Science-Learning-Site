/** The evaluation shown beside the player. timeline.test.ts runs this exact text. */
export const LEAST_MODEL_SOURCE = `// The least Herbrand model of two rules: apply both to everything known,
// round after round, until nothing new appears. What is never derived is false.
//   Parent(x, y) → Anc(x, y)
//   Anc(x, y) ∧ Parent(y, z) → Anc(x, z)
function ancestors(parent: [string, string][]): Set<string> {
  let anc = new Set<string>();
  while (true) {
    const next = new Set(anc);
    for (const [x, y] of parent) next.add(x + "→" + y); // rule 1
    for (const fact of anc) {
      const [x, y] = fact.split("→");
      for (const [p, z] of parent) if (p === y) next.add(x + "→" + z); // rule 2
    }
    if (next.size === anc.size) return anc; // a fixpoint: the least model
    anc = next;
  }
}`;
