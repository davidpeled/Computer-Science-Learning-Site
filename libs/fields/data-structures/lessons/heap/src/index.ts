import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const heap = /* @__PURE__ */ defineTopic({
  slug: "heap",
  title: "Heap and priority queue",
  summary: "A tree packed into an array that always keeps the smallest item on top, so the most urgent job is one step away.",
  category: "trees",
  difficulty: "core",
  minutes: 12,
  tags: ["heap", "binary heap", "min-heap", "max-heap", "priority queue", "sift up", "sift down", "complete binary tree", "heapsort", "scheduling"],
  load: () => import("./lesson"),
});
