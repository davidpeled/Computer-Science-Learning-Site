import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const avlTree = /* @__PURE__ */ defineTopic({
  slug: "avl-tree",
  title: "AVL tree",
  summary: "A search tree that rebalances itself with small rotations, so it never turns into a slow chain whatever order keys arrive in.",
  category: "trees",
  difficulty: "deep",
  minutes: 9,
  tags: ["balanced tree", "self-balancing", "rotation", "balance factor", "binary search tree", "red-black tree", "O(log n)"],
  load: () => import("./lesson"),
});
