import { defineTopic } from "@cs/__FIELD__-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const __CAMEL__ = /* @__PURE__ */ defineTopic({
  slug: "__SLUG__",
  title: "__TITLE__",
  summary: "TODO: one plain sentence — what will the reader be able to do with this pattern?",
  category: "__CATEGORY__",
  difficulty: "core",
  minutes: 10,
  tags: [],
  load: () => import("./lesson"),
});
