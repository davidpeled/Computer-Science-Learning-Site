import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const abstractSyntaxTree = /* @__PURE__ */ defineTopic({
  slug: "abstract-syntax-tree",
  title: "Abstract syntax trees",
  summary: "How a parser turns the text of code into a tree of operations, why that tree drops the brackets, and how compilers, interpreters and linters walk it.",
  category: "context-free",
  difficulty: "core",
  minutes: 12,
  tags: ["AST", "abstract syntax tree", "parse tree", "parsing", "recursive descent", "precedence", "associativity", "interpreter", "compiler"],
  load: () => import("./lesson"),
});
