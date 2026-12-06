import type { Topic } from "@cs/kernel";
import type { DataStructuresCategory } from "@cs/data-structures-shared";
import { stack } from "@cs/lesson-stack";
import { queue } from "@cs/lesson-queue";
import { tree } from "@cs/lesson-tree";
import { binaryTree } from "@cs/lesson-binary-tree";
import { linkedList } from "@cs/lesson-linked-list";
import { hashMap } from "@cs/lesson-hash-map";
import { heap } from "@cs/lesson-heap";
import { binarySearchTree } from "@cs/lesson-binary-search-tree";
import { graph } from "@cs/lesson-graph";
import { trie } from "@cs/lesson-trie";
import { unionFind } from "@cs/lesson-union-find";
import { avlTree } from "@cs/lesson-avl-tree";
import { redBlackTree } from "@cs/lesson-red-black-tree";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<DataStructuresCategory>[] = [stack, queue, tree, binaryTree, binarySearchTree, avlTree, redBlackTree, heap, trie, linkedList, hashMap, graph, unionFind];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic` adds new lessons here.
 */
const drafts: Topic<DataStructuresCategory>[] = [
  // @new-topic
];

/**
 * Every data structures lesson, in reading order within its category.
 * Add one with:  pnpm new:topic data-structures <category> <slug> "<Title>"
 */
export const dataStructuresTopics: Topic<DataStructuresCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
