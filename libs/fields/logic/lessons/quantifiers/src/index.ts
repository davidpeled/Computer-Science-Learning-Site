import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const quantifiers = /* @__PURE__ */ defineTopic({
  slug: "quantifiers",
  title: "Predicates and quantifiers",
  summary: "How first-order logic says “every” and “some” about the elements of a domain, how to negate those claims, and why ∀x ∃y and ∃y ∀x say different things.",
  category: "first-order",
  difficulty: "core",
  minutes: 12,
  tags: ["first-order logic", "predicate logic", "predicate", "quantifier", "for all", "there exists", "every", "some", "nested quantifiers", "counterexample", "witness"],
  load: () => import("./lesson"),
});
