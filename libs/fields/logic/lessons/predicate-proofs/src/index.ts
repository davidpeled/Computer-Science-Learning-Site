import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const predicateProofs = /* @__PURE__ */ defineTopic({
  slug: "predicate-proofs",
  title: "Proofs with quantifiers",
  summary: "The predicate calculus: substituting a term for a variable without capturing it, the axioms and the generalization rule for ∀, a proof checked line by line, and why the calculus is complete and compact but not decidable.",
  category: "first-order",
  difficulty: "deep",
  minutes: 15,
  tags: ["predicate calculus", "first-order logic", "substitution", "free for", "variable capture", "free variable", "bound variable", "generalization", "Gödel's completeness theorem", "compactness", "undecidability"],
  load: () => import("./lesson"),
});
