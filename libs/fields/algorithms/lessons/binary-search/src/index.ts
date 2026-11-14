import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const binarySearch = /* @__PURE__ */ defineTopic({
  slug: "binary-search",
  title: "Binary search",
  summary: "Find something in sorted data by halving the candidates each time, the idea behind git bisect.",
  category: "searching",
  difficulty: "intro",
  minutes: 8,
  tags: ["divide and conquer", "sorted data", "git bisect", "O(log n)"],
  load: () => import("./lesson"),
});
