import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const iterator = /* @__PURE__ */ defineTopic({
  slug: "iterator",
  title: "Iterator",
  summary: "Walk through a collection one item at a time without knowing how it is stored, even when it arrives page by page.",
  category: "behavioral",
  difficulty: "intro",
  minutes: 8,
  tags: ["iterator", "for...of", "generator", "pagination", "cursor", "collection", "traversal"],
  load: () => import("./lesson"),
});
