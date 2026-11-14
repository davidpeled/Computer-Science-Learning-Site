import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const bubbleSort = /* @__PURE__ */ defineTopic({
  slug: "bubble-sort",
  title: "Bubble sort",
  summary: "Compare neighbors and swap them, so the biggest value floats to the end like a bubble.",
  category: "sorting",
  difficulty: "intro",
  minutes: 6,
  tags: ["swap", "nested loops", "O(n²)"],
  load: () => import("./lesson"),
});
