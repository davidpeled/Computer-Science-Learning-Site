/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Can some of these gift cards add up to exactly \`total\`?
function canPay(cards: number[], total: number, i = 0): boolean {
  if (i === cards.length) return total === 0;      // one complete choice: check it
  return canPay(cards, total - cards[i], i + 1)    // use card i ...
      || canPay(cards, total, i + 1);              // ... or skip it
}`;
