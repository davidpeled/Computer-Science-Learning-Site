/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function indexOf(sorted: number[], target: number): number {
  let lo = 0;
  let hi = sorted.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2); // one probe
    if (sorted[mid] === target) return mid;
    if (sorted[mid] < target) lo = mid + 1; // drop the left half
    else hi = mid - 1;                      // drop the right half
  }
  return -1;
}`;
