import type { Topic } from "@cs/kernel";
import type { DataStructuresCategory } from "@cs/data-structures-shared";
import { stack } from "@cs/lesson-stack";
import { queue } from "@cs/lesson-queue";
import { tree } from "@cs/lesson-tree";
import { binaryTree } from "@cs/lesson-binary-tree";
import { linkedList } from "@cs/lesson-linked-list";
import { hashMap } from "@cs/lesson-hash-map";
// @new-topic-import

/**
 * Every data structures lesson, in reading order within its category.
 * Add one with:  pnpm new:topic data-structures <category> <slug> "<Title>"
 */
export const dataStructuresTopics: Topic<DataStructuresCategory>[] = [
  stack,
  queue,
  tree,
  binaryTree,
  linkedList,
  hashMap,
  // @new-topic
];
