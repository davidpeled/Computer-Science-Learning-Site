import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const exponentialTime = /* @__PURE__ */ defineTopic({
  slug: "exponential-time",
  title: "Exponential time O(2ⁿ)",
  summary: "Trying every combination: each extra item doubles the work, so a hundred items would outlast the universe.",
  category: "time",
  difficulty: "core",
  minutes: 8,
  tags: ["O(2ⁿ)", "brute force", "subsets", "recursion"],
  load: () => import("./lesson"),
});
