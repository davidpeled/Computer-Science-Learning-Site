import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const graphColoring = /* @__PURE__ */ defineTopic({
  slug: "graph-coloring",
  title: "Graph coloring",
  summary: "Give neighbors different colors using as few as you can, and watch the greedy Welsh-Powell rule schedule exams with no clashes.",
  category: "advanced",
  difficulty: "core",
  minutes: 10,
  tags: ["graph coloring", "Welsh-Powell", "greedy", "scheduling", "register allocation", "chromatic number", "NP-complete", "graph"],
  load: () => import("./lesson"),
});
