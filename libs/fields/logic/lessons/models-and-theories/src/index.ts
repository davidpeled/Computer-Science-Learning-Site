import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const modelsAndTheories = /* @__PURE__ */ defineTopic({
  slug: "models-and-theories",
  title: "Theories and their models",
  summary: "A first look at model theory: a theory is a set of axioms, a model is a structure in which all of them are true, and checking a structure against the axioms finds a witness for every ∃ and a counterexample for a false one.",
  category: "models",
  difficulty: "core",
  minutes: 12,
  tags: ["model theory", "theory", "model", "structure", "axiom", "satisfaction", "isomorphism", "elementary equivalence", "Löwenheim–Skolem", "graph", "consequence"],
  load: () => import("./lesson"),
});
