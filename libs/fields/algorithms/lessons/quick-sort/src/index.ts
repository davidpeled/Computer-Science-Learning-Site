import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const quickSort = /* @__PURE__ */ defineTopic({
  slug: "quick-sort",
  title: "Quicksort",
  summary: "Pick one item as a pivot, put everything smaller on its left and everything larger on its right, then do the same to each side.",
  category: "sorting",
  difficulty: "core",
  minutes: 10,
  tags: ["quicksort", "quick sort", "pivot", "partition", "divide and conquer", "recursion", "in place", "Lomuto", "sorting"],
  load: () => import("./lesson"),
});
