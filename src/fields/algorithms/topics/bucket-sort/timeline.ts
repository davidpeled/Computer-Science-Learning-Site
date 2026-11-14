import { createRecorder, type Timeline } from "@/visualization";
import { bucketFrame, clearBucketMarks, type BucketFrame } from "../../domain/bucket-frame";

/** Example input shown in the lesson: ten values from 0 to 49. */
export const SAMPLE = [37, 12, 45, 3, 28, 21, 49, 8, 33, 17] as const;

/** Line numbers in the lesson's SOURCE excerpt. */
export const LINES = { setup: [2, 3], scatter: [4, 5, 6], sort: [7, 8, 9], gather: 10 } as const;

export const BUCKET_COUNT = 5;
export const RANGE = 50; // values are 0 to 49

const labelFor = (bucket: number) => {
  const size = RANGE / BUCKET_COUNT;
  return `${bucket * size}–${bucket * size + size - 1}`;
};

/**
 * Bucket sort, recorded as a timeline: scatter every value into the bucket that owns
 * its range, sort each small bucket, then read the buckets out in order.
 */
export function record(input: readonly number[] = SAMPLE): Timeline<BucketFrame> {
  const rec = createRecorder<BucketFrame>();
  const size = RANGE / BUCKET_COUNT;
  const frame = bucketFrame(input, Array.from({ length: BUCKET_COUNT }, (_, bucket) => labelFor(bucket)));

  rec.step(
    frame,
    `${input.length} values waiting, and ${BUCKET_COUNT} empty buckets. Each bucket owns a range of ${size} values.`,
    LINES.setup,
  );

  // 1. Scatter: one look at the value, one drop into its bucket. No comparing with other values.
  while (frame.input.length > 0) {
    const item = frame.input.shift()!;
    const bucket = Math.floor(item.value / size);
    clearBucketMarks(frame);
    frame.buckets[bucket]!.items.push(item);
    frame.marks[item.id] = "change";
    rec.step(frame, `${item.value} divided by ${size} lands in bucket ${labelFor(bucket)}, so it drops in.`, LINES.scatter);
  }
  clearBucketMarks(frame);

  // 2. Sort each bucket on its own. Buckets are small, so this is cheap.
  frame.buckets.forEach((bucket, index) => {
    if (bucket.items.length < 2) return; // nothing to sort in a bucket of zero or one
    const sorted = [...bucket.items].sort((a, b) => a.value - b.value);
    const inOrder = sorted.every((item, position) => item === bucket.items[position]);
    const before = bucket.items.map((item) => item.value).join(", ");
    for (const item of bucket.items) frame.marks[item.id] = "focus";
    rec.step(
      frame,
      inOrder
        ? `Bucket ${labelFor(index)} holds ${before}. Already in order.`
        : `Bucket ${labelFor(index)} holds ${before}. Sort just this small bucket.`,
      LINES.sort,
    );
    if (!inOrder) {
      bucket.items = sorted;
      for (const item of bucket.items) frame.marks[item.id] = "change";
      rec.step(frame, `Bucket ${labelFor(index)} is now ${sorted.map((item) => item.value).join(", ")}.`, LINES.sort);
    }
    clearBucketMarks(frame);
  });

  // 3. Gather: empty the buckets, in order, into the output.
  frame.buckets.forEach((bucket, index) => {
    if (bucket.items.length === 0) return;
    const moved = bucket.items;
    bucket.items = [];
    for (const item of moved) {
      frame.output.push(item);
      frame.marks[item.id] = "settled";
    }
    rec.step(frame, `Read bucket ${labelFor(index)} out: ${moved.map((item) => item.value).join(", ")} join the sorted list.`, LINES.gather);
  });

  rec.step(frame, `Sorted: ${frame.output.map((item) => item.value).join(", ")}. Buckets were already in range order, so no merging was needed.`, LINES.gather);
  return rec.done();
}
