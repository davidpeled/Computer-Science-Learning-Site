/** Code beside the git bisect visualization. `BISECT_LINES` in timeline.ts point into it (see timeline.test.ts). */
export const BISECT_SOURCE = `function findFirstBad(commits: Commit[], isBad: (c: Commit) => boolean): Commit {
  let lo = 1;                     // commit 0 is known good
  let hi = commits.length - 1;    // the latest commit is known bad
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (isBad(commits[mid])) {    // build it and run the tests
      hi = mid;                   // broken here, so the culprit is here or earlier
    } else {
      lo = mid + 1;               // fine here, so the culprit is later
    }
  }
  return commits[lo];
}`;

/** Code beside the plain-array visualization. `SEARCH_LINES` in timeline.ts point into it. */
export const SEARCH_SOURCE = `function binarySearch(items: number[], target: number): number {
  let lo = 0;
  let hi = items.length - 1;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (items[mid] === target) return mid;
    if (items[mid] < target) lo = mid + 1; // target is to the right
    else hi = mid - 1;                     // target is to the left
  }
  return -1; // not in the list
}`;
