/** Code beside the players. `LARGEST_LINES`, `SEARCH_LINES` and `BUGGY_LINES` in timeline.ts point into it, and timeline.test.ts runs it. */
export const LARGEST_SOURCE = `function largest(items: number[]): number {
  let best = items[0];
  let i = 1;
  // Invariant: best is the largest of the first i items.
  while (i < items.length) {
    if (items[i] > best) best = items[i];
    i++;
  }
  return best; // i is items.length, so: the largest of them all
}`;

export const SEARCH_SOURCE = `function binarySearch(items: number[], target: number): number {
  let lo = 0;
  let hi = items.length - 1;
  // Invariant: every item before lo is smaller than target,
  // and every item after hi is larger.
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (items[mid] === target) return mid;
    if (items[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return -1; // nothing is left between lo and hi
}`;

export const BUGGY_SOURCE = `function firstAtLeast(items: number[], target: number): number {
  let lo = 0;
  let hi = items.length - 1; // the last item is at least target
  while (lo < hi) {
    // Invariant: every item before lo is smaller than target,
    // and items[hi] is at least target.
    const mid = Math.floor((lo + hi) / 2);
    if (items[mid] < target) lo = mid + 1;
    else hi = mid - 1; // the bug
  }
  return items[lo];
}`;
