import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const depthFirstSearch = /* @__PURE__ */ defineTopic({
  slug: "depth-first-search",
  title: "Depth-first search",
  summary: "Follow one road as far as it goes, then back up, and see how that explores a whole network.",
  category: "searching",
  difficulty: "core",
  minutes: 10,
  tags: ["DFS", "graph", "stack", "recursion", "backtracking", "traversal", "maze"],
  load: () => import("./lesson"),
});
