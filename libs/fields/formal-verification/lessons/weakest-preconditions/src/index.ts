import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const weakestPreconditions = /* @__PURE__ */ defineTopic({
  slug: "weakest-preconditions",
  title: "Weakest preconditions",
  summary: "Let a program work out what your code needs. Walk a clamp function backwards and it hands you the condition nobody wrote down, then see how a loop becomes a short list of things to prove.",
  category: "program-proofs",
  difficulty: "deep",
  minutes: 13,
  tags: ["weakest precondition", "predicate transformer", "Dijkstra", "verification condition", "VC generation", "proof obligation", "loop invariant", "Dafny", "Frama-C", "Boogie", "Why3", "contract", "clamp", "backward reasoning"],
  load: () => import("./lesson"),
});
