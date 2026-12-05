/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `function quickSort(items: number[], lo = 0, hi = items.length - 1): void {
  if (lo >= hi) return; // zero or one item is already sorted
  const p = partition(items, lo, hi);
  quickSort(items, lo, p - 1);
  quickSort(items, p + 1, hi);
}

function partition(items: number[], lo: number, hi: number): number {
  const pivot = items[hi];
  let i = lo; // where the next item smaller than the pivot goes
  for (let j = lo; j < hi; j++) {
    if (items[j] < pivot) {
      [items[i], items[j]] = [items[j], items[i]];
      i++;
    }
  }
  [items[i], items[hi]] = [items[hi], items[i]];
  return i;
}`;
