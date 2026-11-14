import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const breadthFirstSearch = /* @__PURE__ */ defineTopic({
  slug: "breadth-first-search",
  title: "Breadth-first search",
  summary: "Explore a network one ring at a time, and see why that always finds the fewest-roads route.",
  category: "searching",
  difficulty: "core",
  minutes: 10,
  tags: ["BFS", "graph", "queue", "shortest path", "level order", "traversal", "social network"],
  load: () => import("./lesson"),
});
