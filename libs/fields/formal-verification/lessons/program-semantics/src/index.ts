import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const programSemantics = /* @__PURE__ */ defineTopic({
  slug: "program-semantics",
  title: "Program semantics",
  summary: "Before you can prove anything about code, its meaning has to be exact. Run a program by rules, one small step at a time, then the same program as one tree of results.",
  category: "program-proofs",
  difficulty: "core",
  minutes: 11,
  tags: ["semantics", "operational semantics", "small-step", "big-step", "natural semantics", "denotational semantics", "axiomatic semantics", "interpreter", "configuration", "state", "undefined behavior", "program equivalence", "nontermination", "compiler correctness"],
  load: () => import("./lesson"),
});
