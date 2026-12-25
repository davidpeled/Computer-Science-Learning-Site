import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const __CAMEL__ = /* @__PURE__ */ defineTopic({
  slug: "__SLUG__",
  title: "__TITLE__",
  summary: "TODO: one plain sentence — what will the reader understand after this lesson?",
  category: "__CATEGORY__",
  difficulty: "intro",
  minutes: 8,
  tags: [],
  load: () => import("./lesson"),
});
