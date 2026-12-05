import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const quadraticTime = /* @__PURE__ */ defineTopic({
  slug: "quadratic-time",
  title: "Quadratic time O(n²)",
  summary: "Comparing every item with every other: double the input and the work grows four times.",
  category: "time",
  difficulty: "intro",
  minutes: 8,
  tags: ["O(n²)", "nested loops", "all pairs", "duplicates"],
  load: () => import("./lesson"),
});
