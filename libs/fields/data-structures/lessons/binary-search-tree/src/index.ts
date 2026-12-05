import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const binarySearchTree = /* @__PURE__ */ defineTopic({
  slug: "binary-search-tree",
  title: "Binary search tree",
  summary: "A binary tree that keeps smaller keys on the left and larger on the right, so every step down halves where a key can be.",
  category: "trees",
  difficulty: "core",
  minutes: 12,
  tags: ["binary search tree", "BST", "search", "insert", "delete", "successor", "in-order", "sorted", "balanced", "TreeMap"],
  load: () => import("./lesson"),
});
