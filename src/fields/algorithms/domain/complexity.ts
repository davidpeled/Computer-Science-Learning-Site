/** Big-O notation, kept as display strings: "O(n log n)". */
export type BigO = `O(${string})`;

export interface Complexity {
  time: { best: BigO; average: BigO; worst: BigO };
  space: BigO;
  /** Sorting only: equal items keep their original order. */
  stable?: boolean;
  /** Works without allocating a second copy of the input. */
  inPlace?: boolean;
}
