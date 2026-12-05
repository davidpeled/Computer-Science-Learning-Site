import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const linearithmicTime = /* @__PURE__ */ defineTopic({
  slug: "linearithmic-time",
  title: "Linearithmic time O(n log n)",
  summary: "A full pass over the data on each of log n levels: the cost of sorting well.",
  category: "time",
  difficulty: "core",
  minutes: 8,
  tags: ["O(n log n)", "merge sort", "divide and conquer", "sorting"],
  load: () => import("./lesson"),
});
