/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `type Item = { name: string; weight: number; value: number };

function knapsack(items: Item[], capacity: number): number {
  // best[w]: the most value that fits in a bag of size w,
  // using only the items looked at so far
  const best = new Array(capacity + 1).fill(0);

  for (const item of items) {
    // go down, so each item is counted at most once
    for (let w = capacity; w >= item.weight; w--) {
      const take = best[w - item.weight] + item.value;
      if (take > best[w]) best[w] = take;
    }
  }
  return best[capacity];
}`;
