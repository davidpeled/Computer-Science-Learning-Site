/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function find(sorted: number[], target: number, lo = 0, hi = sorted.length - 1): number {
  if (lo > hi) return -1;                    // nothing left: start unwinding
  const mid = Math.floor((lo + hi) / 2);
  if (sorted[mid] === target) return mid;
  return sorted[mid] < target
    ? find(sorted, target, mid + 1, hi)      // a new frame for the right half
    : find(sorted, target, lo, mid - 1);     // a new frame for the left half
}`;
