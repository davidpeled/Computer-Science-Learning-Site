import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const greedyAlgorithm = /* @__PURE__ */ defineTopic({
  slug: "greedy-algorithm",
  title: "Greedy algorithm",
  summary: "Always take the best-looking choice right now, and see why that gives the cheapest route in Dijkstra's algorithm.",
  category: "advanced",
  difficulty: "core",
  minutes: 12,
  tags: ["greedy", "Dijkstra", "shortest path", "graph", "weighted graph", "navigation", "routing", "priority queue"],
  load: () => import("./lesson"),
});
