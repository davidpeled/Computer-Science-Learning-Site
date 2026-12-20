import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const normalForms = /* @__PURE__ */ defineTopic({
  slug: "normal-forms",
  title: "Equivalence and normal forms",
  summary: "When two formulas say the same thing, the laws that rewrite one into the other, and how any formula becomes CNF or DNF, the shapes that solvers and circuits work with.",
  category: "propositional",
  difficulty: "core",
  minutes: 12,
  tags: ["logical equivalence", "De Morgan", "CNF", "DNF", "conjunctive normal form", "disjunctive normal form", "negation normal form", "distribution", "functional completeness", "complete set of connectives", "refactoring conditions"],
  load: () => import("./lesson"),
});
