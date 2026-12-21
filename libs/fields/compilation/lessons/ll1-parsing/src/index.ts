import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const ll1Parsing = /* @__PURE__ */ defineTopic({
  slug: "ll1-parsing",
  title: "LL(1) parsing",
  summary: "How a predictive parser reads tokens left to right with a stack and a table built from FIRST and FOLLOW, expanding the leftmost nonterminal by looking at one token, and how it finds a syntax error.",
  category: "front-end",
  difficulty: "core",
  minutes: 12,
  tags: ["ll(1)", "predictive parsing", "top-down parsing", "parse table", "leftmost derivation", "left recursion", "left factoring", "recursive descent", "syntax error"],
  load: () => import("./lesson"),
});
