/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function mergeSort(items: number[]): number[] {
  if (items.length <= 1) return items;
  const mid = Math.floor(items.length / 2);
  const left = mergeSort(items.slice(0, mid)); // halve: log n levels deep
  const right = mergeSort(items.slice(mid));
  const out: number[] = [];
  let i = 0;
  let j = 0;
  while (out.length < items.length) {          // merge: every item moves once
    if (j >= right.length || (i < left.length && left[i] <= right[j])) out.push(left[i++]);
    else out.push(right[j++]);
  }
  return out;
}`;
