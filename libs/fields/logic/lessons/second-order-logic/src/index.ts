import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const secondOrderLogic = /* @__PURE__ */ defineTopic({
  slug: "second-order-logic",
  title: "Many-sorted and second-order logic",
  summary: "Two ways to extend first-order logic: sorts, which give variables types and change nothing deep, and quantifiers over sets, which can say “reachable” and “finite” but lose completeness and compactness.",
  category: "limits",
  difficulty: "deep",
  minutes: 13,
  tags: ["many-sorted logic", "sorts", "types", "second-order logic", "monadic second-order logic", "set quantifier", "reachability", "transitive closure", "induction", "categoricity", "Henkin semantics"],
  load: () => import("./lesson"),
});
