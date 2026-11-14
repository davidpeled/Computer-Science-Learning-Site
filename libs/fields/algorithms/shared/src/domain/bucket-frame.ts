import type { VizMark } from "@cs/visualization";
import type { ArrayItem } from "./array-frame";

/**
 * The frame type for algorithms that sort by sending items into containers:
 * bucket sort, counting sort, radix sort passes.
 *
 * Every item lives in exactly one place: still waiting in `input`, inside one
 * bucket, or already placed in `output`. Items keep a stable `id`, so a renderer
 * can fly an item from one place to the next.
 */
export interface Bucket {
  /** What belongs here, e.g. "10–19". */
  label: string;
  /** Top to bottom order of arrival: the first item is at the bottom of the pile. */
  items: ArrayItem[];
}

export interface BucketFrame {
  input: ArrayItem[];
  buckets: Bucket[];
  output: ArrayItem[];
  marks: Record<string, VizMark>;
}

/** The starting frame: every value waiting in the input row, `bucketLabels` as empty buckets. */
export function bucketFrame(values: readonly number[], bucketLabels: readonly string[]): BucketFrame {
  return {
    input: values.map((value, index) => ({ id: `i${index}`, value })),
    buckets: bucketLabels.map((label) => ({ label, items: [] })),
    output: [],
    marks: {},
  };
}

export function clearBucketMarks(frame: BucketFrame, keep: readonly VizMark[] = ["settled"]): void {
  for (const [id, mark] of Object.entries(frame.marks)) {
    if (!keep.includes(mark)) delete frame.marks[id];
  }
}
