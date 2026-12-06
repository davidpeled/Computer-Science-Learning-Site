import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const interpreter = /* @__PURE__ */ defineTopic({
  slug: "interpreter",
  title: "Interpreter",
  summary: "Give each rule of a small language its own class, so a sentence becomes a tree of objects that can evaluate itself.",
  category: "behavioral",
  difficulty: "deep",
  minutes: 9,
  tags: ["interpreter", "grammar", "expression tree", "AST", "rules engine", "feature flags", "DSL", "parser"],
  load: () => import("./lesson"),
});
