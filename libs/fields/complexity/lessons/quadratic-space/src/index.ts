import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const quadraticSpace = /* @__PURE__ */ defineTopic({
  slug: "quadratic-space",
  title: "Quadratic memory O(n²)",
  summary: "A slot for every pair of items: tables and grids that quietly outgrow the machine.",
  category: "memory",
  difficulty: "core",
  minutes: 7,
  tags: ["O(n²) space", "matrix", "dynamic programming", "adjacency matrix"],
  load: () => import("./lesson"),
});
