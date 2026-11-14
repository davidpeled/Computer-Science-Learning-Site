import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const mergeSort = /* @__PURE__ */ defineTopic({
  slug: "merge-sort",
  title: "Merge sort",
  summary: "Split the list in half until it is trivial, then merge sorted halves back together.",
  category: "sorting",
  difficulty: "core",
  minutes: 9,
  tags: ["divide and conquer", "recursion", "O(n log n)"],
  load: () => import("./lesson"),
});
