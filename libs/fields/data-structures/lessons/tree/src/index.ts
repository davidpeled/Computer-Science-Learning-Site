import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still a draft.
export const tree = /* @__PURE__ */ defineTopic({
  slug: "tree",
  title: "Tree",
  summary: "Data arranged as a hierarchy: one root that branches into children, like folders inside folders.",
  category: "trees",
  difficulty: "intro",
  minutes: 8,
  tags: ["tree", "root", "parent", "child", "leaf", "depth", "height", "subtree", "hierarchy", "folders", "DOM"],
  load: () => import("./lesson"),
});
