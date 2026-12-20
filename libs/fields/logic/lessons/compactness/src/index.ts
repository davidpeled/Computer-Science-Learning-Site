import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const compactness = /* @__PURE__ */ defineTopic({
  slug: "compactness",
  title: "Compactness",
  summary: "Why an infinite set of formulas is satisfiable as soon as every finite part of it is: grow the tree of partial assignments, prune the branches that break a formula, and follow a branch that never dies.",
  category: "propositional",
  difficulty: "deep",
  minutes: 12,
  tags: ["compactness theorem", "satisfiable", "finitely satisfiable", "König's lemma", "infinite set of formulas", "partial assignment", "graph coloring", "propositional calculus"],
  load: () => import("./lesson"),
});
