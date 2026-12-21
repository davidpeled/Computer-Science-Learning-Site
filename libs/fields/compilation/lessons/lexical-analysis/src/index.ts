import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const lexicalAnalysis = /* @__PURE__ */ defineTopic({
  slug: "lexical-analysis",
  title: "Lexical analysis",
  summary: "How a lexer turns characters into tokens with one DFA kept as a table, why it always takes the longest match, and where keywords and errors fit.",
  category: "front-end",
  difficulty: "core",
  minutes: 11,
  tags: ["lexer", "scanner", "token", "lexeme", "longest match", "maximal munch", "dfa", "transition table", "keywords", "lex", "flex"],
  load: () => import("./lesson"),
});
