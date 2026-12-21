import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const lrParsing = /* @__PURE__ */ defineTopic({
  slug: "lr-parsing",
  title: "LR parsing",
  summary: "How a shift-reduce parser builds the tree bottom-up, with a stack of states and an SLR table built from LR(0) items, and why LR(1) and LALR parse more grammars.",
  category: "front-end",
  difficulty: "deep",
  minutes: 14,
  tags: ["lr parsing", "shift-reduce", "bottom-up parsing", "slr", "lr(0) items", "lr(1)", "lalr", "yacc", "bison", "handle", "rightmost derivation", "conflict"],
  load: () => import("./lesson"),
});
