import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const truthTables = /* @__PURE__ */ defineTopic({
  slug: "truth-tables",
  title: "Truth tables",
  summary: "How to list every way the variables of a formula can be set, decide whether it is always, never or sometimes true, and check whether an argument is valid.",
  category: "propositional",
  difficulty: "intro",
  minutes: 10,
  tags: ["truth table", "tautology", "contradiction", "satisfiable", "valid argument", "modus ponens", "fallacy", "boolean", "logic"],
  load: () => import("./lesson"),
});
