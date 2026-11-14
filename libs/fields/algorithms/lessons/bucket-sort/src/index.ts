import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const bucketSort = /* @__PURE__ */ defineTopic({
  slug: "bucket-sort",
  title: "Bucket sort",
  summary: "Skip comparing values with each other: drop each into the bucket for its range, then sort the small buckets.",
  category: "sorting",
  difficulty: "core",
  minutes: 8,
  tags: ["buckets", "distribution", "O(n + k)"],
  load: () => import("./lesson"),
});
