import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const logarithmicTime = /* @__PURE__ */ defineTopic({
  slug: "logarithmic-time",
  title: "Logarithmic time O(log n)",
  summary: "Throw away half the input with every step, and a billion items take only thirty.",
  category: "time",
  difficulty: "intro",
  minutes: 7,
  tags: ["O(log n)", "halving", "binary search", "balanced trees"],
  load: () => import("./lesson"),
});
