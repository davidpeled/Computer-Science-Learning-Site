import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const graph = /* @__PURE__ */ defineTopic({
  slug: "graph",
  title: "Graph",
  summary: "Things and the links between them, with no top and no order, and the two ways to store who is linked to whom.",
  category: "graphs",
  difficulty: "core",
  minutes: 10,
  tags: ["graph", "vertex", "node", "edge", "adjacency list", "adjacency matrix", "network", "undirected", "directed", "weighted", "social network"],
  load: () => import("./lesson"),
});
