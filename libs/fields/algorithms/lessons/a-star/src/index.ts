import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const aStar = /* @__PURE__ */ defineTopic({
  slug: "a-star",
  title: "A* search",
  summary: "Find the cheapest route faster by adding a smart guess of the distance left, so the search leans toward the goal.",
  category: "advanced",
  difficulty: "core",
  minutes: 12,
  tags: ["A*", "A star", "pathfinding", "heuristic", "shortest path", "graph", "weighted graph", "navigation", "games", "priority queue"],
  load: () => import("./lesson"),
});
