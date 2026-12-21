import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const syntaxDirectedTranslation = /* @__PURE__ */ defineTopic({
  slug: "syntax-directed-translation",
  title: "Syntax-directed translation",
  summary: "TODO: one plain sentence — what will the reader understand after this lesson?",
  category: "translation",
  difficulty: "intro",
  minutes: 8,
  tags: [],
  load: () => import("./lesson"),
});
