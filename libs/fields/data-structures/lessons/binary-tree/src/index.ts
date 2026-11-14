import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still a draft.
export const binaryTree = /* @__PURE__ */ defineTopic({
  slug: "binary-tree",
  title: "Binary tree",
  summary: "A tree where every node has at most two children, and the four ways to walk through all of them.",
  category: "trees",
  difficulty: "core",
  minutes: 10,
  tags: ["binary tree", "left", "right", "traversal", "preorder", "inorder", "postorder", "level order", "recursion", "expression tree"],
  load: () => import("./lesson"),
});
