import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const dynamicProgramming = /* @__PURE__ */ defineTopic({
  slug: "dynamic-programming",
  title: "Dynamic programming",
  summary: "Solve a big problem by building up the answers to small ones and reusing them, as the knapsack problem shows where greedy fails.",
  category: "advanced",
  difficulty: "core",
  minutes: 14,
  tags: ["dynamic programming", "DP", "knapsack", "0/1 knapsack", "memoization", "tabulation", "subproblems", "optimization", "greedy"],
  load: () => import("./lesson"),
});
