import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const codeGeneration = /* @__PURE__ */ defineTopic({
  slug: "code-generation",
  title: "Code generation",
  summary: "TODO: one plain sentence — what will the reader understand after this lesson?",
  category: "back-end",
  difficulty: "intro",
  minutes: 8,
  tags: [],
  load: () => import("./lesson"),
});
