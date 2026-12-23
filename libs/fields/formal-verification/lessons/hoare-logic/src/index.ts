import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const hoareLogic = /* @__PURE__ */ defineTopic({
  slug: "hoare-logic",
  title: "Hoare logic",
  summary: "Prove a program right on paper: say what holds before and after each line, and let one rule per kind of statement connect them. Prove a swap by reading it backwards, then a loop with its invariant.",
  category: "program-proofs",
  difficulty: "core",
  minutes: 14,
  tags: ["Hoare logic", "Hoare triple", "precondition", "postcondition", "assignment axiom", "loop invariant", "rule of consequence", "partial correctness", "total correctness", "variant", "proof outline", "axiomatic semantics", "design by contract", "separation logic"],
  load: () => import("./lesson"),
});
