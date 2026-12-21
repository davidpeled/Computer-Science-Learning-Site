import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const syntaxDirectedTranslation = /* @__PURE__ */ defineTopic({
  slug: "syntax-directed-translation",
  title: "Syntax-directed translation",
  summary: "How a compiler attaches meaning to a parse: attributes on the nodes of the tree, rules that compute them from their neighbours, synthesized values that flow up and inherited ones that flow down.",
  category: "translation",
  difficulty: "core",
  minutes: 11,
  tags: ["syntax-directed definition", "attribute grammar", "synthesized attribute", "inherited attribute", "annotated parse tree", "s-attributed", "l-attributed", "translation scheme", "semantic rules"],
  load: () => import("./lesson"),
});
