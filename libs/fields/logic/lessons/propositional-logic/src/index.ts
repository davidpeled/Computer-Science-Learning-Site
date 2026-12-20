import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const propositionalLogic = /* @__PURE__ */ defineTopic({
  slug: "propositional-logic",
  title: "Propositions and connectives",
  summary: "What a proposition is, the five connectives that join propositions into formulas, and how a program works out a formula's value from the bottom of its tree up.",
  category: "propositional",
  difficulty: "intro",
  minutes: 10,
  tags: ["logic", "proposition", "boolean", "connective", "and", "or", "not", "implication", "if and only if", "formula", "evaluation"],
  load: () => import("./lesson"),
});
