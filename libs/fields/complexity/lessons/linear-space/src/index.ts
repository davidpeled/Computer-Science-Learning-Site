import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const linearSpace = /* @__PURE__ */ defineTopic({
  slug: "linear-space",
  title: "Linear memory O(n)",
  summary: "Keeping one thing per input item: a copy, a set, a cache, and the time it often buys.",
  category: "memory",
  difficulty: "intro",
  minutes: 6,
  tags: ["O(n) space", "hash set", "copies", "space-time trade-off"],
  load: () => import("./lesson"),
});
