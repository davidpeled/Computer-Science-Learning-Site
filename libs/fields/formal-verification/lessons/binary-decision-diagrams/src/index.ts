import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const binaryDecisionDiagrams = /* @__PURE__ */ defineTopic({
  slug: "binary-decision-diagrams",
  title: "Binary decision diagrams",
  summary: "How to hold a huge set of states in a small picture: shrink a tree of yes and no questions by two rules, then explore a thousand states without listing a single one.",
  category: "model-checking",
  difficulty: "deep",
  minutes: 13,
  tags: ["BDD", "ROBDD", "binary decision diagram", "symbolic model checking", "Boolean function", "canonical form", "variable ordering", "reachability", "fixpoint", "state explosion", "hash consing", "equivalence checking", "bounded model checking", "hardware verification"],
  load: () => import("./lesson"),
});
