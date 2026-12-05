import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const logarithmicSpace = /* @__PURE__ */ defineTopic({
  slug: "logarithmic-space",
  title: "Logarithmic memory O(log n)",
  summary: "Recursion that halves its input keeps only log n calls open at once, so its stack stays tiny.",
  category: "memory",
  difficulty: "core",
  minutes: 7,
  tags: ["O(log n) space", "call stack", "recursion depth"],
  load: () => import("./lesson"),
});
