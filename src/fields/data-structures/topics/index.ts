import type { Topic } from "@/kernel";
import type { DataStructuresCategory } from "../categories";
import { stack } from "./stack";
import { queue } from "./queue";
import { tree } from "./tree";
import { binaryTree } from "./binary-tree";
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
  // @new-topic
];
