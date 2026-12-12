import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const cykParsing = /* @__PURE__ */ defineTopic({
  slug: "cyk-parsing",
  title: "Parsing with CYK",
  summary: "How a context-free grammar makes strings, and how the CYK algorithm decides whether it can make a given one by filling a table of every substring, shortest first.",
  category: "context-free",
  difficulty: "core",
  minutes: 11,
  tags: ["CYK", "parsing", "context-free grammar", "Chomsky normal form", "dynamic programming", "parse tree", "balanced brackets"],
  load: () => import("./lesson"),
});
