import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const unionFind = /* @__PURE__ */ defineTopic({
  slug: "union-find",
  title: "Union-find",
  summary: "Keep track of which items belong together, merge two groups in one step, and use it to build the cheapest network with Kruskal's algorithm.",
  category: "graphs",
  difficulty: "core",
  minutes: 9,
  tags: ["disjoint set", "DSU", "union find", "path compression", "union by size", "Kruskal", "minimum spanning tree", "connected components"],
  load: () => import("./lesson"),
});
