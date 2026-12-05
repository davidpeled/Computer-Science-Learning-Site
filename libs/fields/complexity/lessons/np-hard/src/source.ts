/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// "Is there a round trip through every town of g, along g's roads?"
// becomes "Is there a round trip through every town that costs at most n?"
function hamCycleToTsp(towns: string[], g: Set<string>) {
  const cost = (a: string, b: string) =>
    g.has(\`\${a}-\${b}\`) || g.has(\`\${b}-\${a}\`) ? 1 : 2;   // g's roads are cheap
  const budget = towns.length;                         // n legs of cost 1
  return { towns, cost, budget };                      // every pair of towns gets a price
}`;
