import { BUCKET_COUNT, RANGE } from "./timeline";

/** The code shown beside the visualization. `LINES` in timeline.ts point into it (see timeline.test.ts). */
export const SOURCE = `function bucketSort(items: number[], bucketCount = ${BUCKET_COUNT}, max = ${RANGE}): number[] {
  const size = max / bucketCount;
  const buckets: number[][] = Array.from({ length: bucketCount }, () => []);
  for (const value of items) {
    buckets[Math.floor(value / size)].push(value); // no comparing with other values
  }
  for (const bucket of buckets) {
    bucket.sort((a, b) => a - b); // each bucket is small
  }
  return buckets.flat();
}`;
