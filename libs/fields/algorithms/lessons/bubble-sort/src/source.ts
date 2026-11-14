/** The code shown beside the visualization. `LINES` in timeline.ts point into it (see timeline.test.ts). */
export const SOURCE = `function bubbleSort(items: number[]): number[] {
  for (let pass = 0; pass < items.length - 1; pass++) {
    let swapped = false;
    for (let i = 0; i < items.length - 1 - pass; i++) {
      if (items[i] > items[i + 1]) {
        [items[i], items[i + 1]] = [items[i + 1], items[i]];
        swapped = true;
      }
    }
    if (!swapped) break; // a pass with no swaps means we are done
  }
  return items;
}`;
