/** The code shown beside the visualization. `LINES` in timeline.ts point into it (see timeline.test.ts). */
export const SOURCE = `function mergeSort(items: number[], lo = 0, hi = items.length - 1): void {
  if (lo >= hi) return; // one item is already sorted
  const mid = Math.floor((lo + hi) / 2);
  mergeSort(items, lo, mid);
  mergeSort(items, mid + 1, hi);
  merge(items, lo, mid, hi);
}

function merge(items: number[], lo: number, mid: number, hi: number): void {
  const left = items.slice(lo, mid + 1);
  const right = items.slice(mid + 1, hi + 1);
  let i = 0, j = 0, k = lo;
  while (i < left.length && j < right.length) {
    items[k++] = left[i] <= right[j] ? left[i++] : right[j++];
  }
  while (i < left.length) items[k++] = left[i++];
  while (j < right.length) items[k++] = right[j++];
}`;
