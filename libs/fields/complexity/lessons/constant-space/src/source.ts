/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function reverseInPlace(items: string[]): void {
  let i = 0;                       // extra memory: i ...
  let j = items.length - 1;        // ... j ...
  while (i < j) {
    const tmp = items[i];          // ... and tmp. Nothing else.
    items[i] = items[j];
    items[j] = tmp;
    i++;
    j--;
  }
}`;
