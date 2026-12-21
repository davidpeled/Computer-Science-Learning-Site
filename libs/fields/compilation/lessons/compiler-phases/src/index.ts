import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const compilerPhases = /* @__PURE__ */ defineTopic({
  slug: "compiler-phases",
  title: "The phases of a compiler",
  summary: "How one statement travels through a compiler: the lexer, parser and type checker understand it, then the IR generator, optimizer and code generator rewrite it for a machine.",
  category: "front-end",
  difficulty: "intro",
  minutes: 9,
  tags: ["compiler", "phases", "front end", "back end", "symbol table", "lexer", "parser", "intermediate representation", "optimizer", "code generation"],
  load: () => import("./lesson"),
});
