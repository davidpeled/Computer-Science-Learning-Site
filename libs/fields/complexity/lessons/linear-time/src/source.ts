/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function highest(prices: number[]): number {
  let best = -Infinity;
  for (const price of prices) {
    if (price > best) best = price; // one look per price
  }
  return best;
}`;
