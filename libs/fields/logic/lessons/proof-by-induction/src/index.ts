import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const proofByInduction = /* @__PURE__ */ defineTopic({
  slug: "proof-by-induction",
  title: "Proof by induction",
  summary: "How two short arguments, a base case and a step, prove a claim for every number or every tree, why it is recursion read as a proof, and what to do when the step does not go through.",
  category: "propositional",
  difficulty: "core",
  minutes: 12,
  tags: ["mathematical induction", "structural induction", "strong induction", "base case", "inductive step", "induction hypothesis", "recursion", "natural numbers", "trees", "strengthening", "proof"],
  load: () => import("./lesson"),
});
