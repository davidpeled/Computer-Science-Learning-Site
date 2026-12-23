import type { Topic } from "@cs/kernel";
import type { AlgorithmCategory } from "@cs/algorithms-shared";
import { bubbleSort } from "@cs/lesson-bubble-sort";
import { mergeSort } from "@cs/lesson-merge-sort";
import { bucketSort } from "@cs/lesson-bucket-sort";
import { binarySearch } from "@cs/lesson-binary-search";
import { greedyAlgorithm } from "@cs/lesson-greedy-algorithm";
import { breadthFirstSearch } from "@cs/lesson-breadth-first-search";
import { depthFirstSearch } from "@cs/lesson-depth-first-search";
import { aStar } from "@cs/lesson-a-star";
import { quickSort } from "@cs/lesson-quick-sort";
import { dynamicProgramming } from "@cs/lesson-dynamic-programming";
import { graphColoring } from "@cs/lesson-graph-coloring";
import { loopInvariants } from "@cs/lesson-loop-invariants";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<AlgorithmCategory>[] = [bubbleSort, mergeSort, quickSort, bucketSort, binarySearch, breadthFirstSearch, depthFirstSearch, greedyAlgorithm, graphColoring, dynamicProgramming, aStar, loopInvariants];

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
