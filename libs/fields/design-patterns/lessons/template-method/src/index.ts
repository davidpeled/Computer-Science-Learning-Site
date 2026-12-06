import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const templateMethod = /* @__PURE__ */ defineTopic({
  slug: "template-method",
  title: "Template Method",
  summary: "Write an algorithm's steps once in a base class, and let subclasses fill in only the steps that differ.",
  category: "behavioral",
  difficulty: "core",
  minutes: 8,
  tags: ["template method", "inheritance", "abstract class", "hook", "framework", "Hollywood principle"],
  load: () => import("./lesson"),
});
