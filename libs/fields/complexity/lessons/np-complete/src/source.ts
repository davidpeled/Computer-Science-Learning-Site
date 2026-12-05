/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Turn a formula into a graph that has a clique of size k
// (k nodes all joined to each other) exactly when the formula can be made true.
function satToClique(clauses: Literal[][]): { nodes: Spot[]; roads: [Spot, Spot][]; k: number } {
  const nodes = clauses.flatMap((clause, i) => clause.map((lit) => ({ clause: i, lit })));
  const roads: [Spot, Spot][] = [];
  for (const u of nodes) {
    for (const v of nodes) {
      const differentClauses = u.clause < v.clause;
      const compatible = !(u.lit.name === v.lit.name && u.lit.negated !== v.lit.negated);
      if (differentClauses && compatible) roads.push([u, v]);
    }
  }
  return { nodes, roads, k: clauses.length };   // polynomial: at most n² roads
}`;
