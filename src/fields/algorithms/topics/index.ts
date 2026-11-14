import type { Topic } from "@/kernel";
import type { AlgorithmCategory } from "../categories";
import { bubbleSort } from "./bubble-sort";
import { mergeSort } from "./merge-sort";
import { bucketSort } from "./bucket-sort";
import { binarySearch } from "./binary-search";
import { greedyAlgorithm } from "./greedy-algorithm";
import { breadthFirstSearch } from "./breadth-first-search";
import { depthFirstSearch } from "./depth-first-search";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<AlgorithmCategory>[] = [bubbleSort, mergeSort, bucketSort, binarySearch, breadthFirstSearch, depthFirstSearch, greedyAlgorithm];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic` adds new lessons here.
 */
const drafts: Topic<AlgorithmCategory>[] = [
  // @new-topic
];

/** Every algorithm lesson, in reading order within its category. */
export const algorithmTopics: Topic<AlgorithmCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
