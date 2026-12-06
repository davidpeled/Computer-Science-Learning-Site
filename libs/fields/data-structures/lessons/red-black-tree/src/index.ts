import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const redBlackTree = /* @__PURE__ */ defineTopic({
  slug: "red-black-tree",
  title: "Red-black tree",
  summary: "A search tree that stays balanced with a few color rules, fixing most inserts by recoloring and rotating only when it must.",
  category: "trees",
  difficulty: "deep",
  minutes: 10,
  tags: ["balanced tree", "self-balancing", "rotation", "recolor", "binary search tree", "AVL tree", "TreeMap", "std::map", "O(log n)"],
  load: () => import("./lesson"),
});
