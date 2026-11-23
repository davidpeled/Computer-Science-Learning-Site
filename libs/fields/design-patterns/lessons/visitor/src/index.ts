import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const visitor = /* @__PURE__ */ defineTopic({
  slug: "visitor",
  title: "Visitor",
  summary: "Add new operations to a family of classes without editing any of them.",
  category: "behavioral",
  difficulty: "core",
  minutes: 8,
  tags: ["double dispatch", "syntax tree", "polymorphism", "open closed"],
  load: () => import("./lesson"),
});
