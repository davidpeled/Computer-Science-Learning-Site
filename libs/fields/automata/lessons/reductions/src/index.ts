import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const reductions = /* @__PURE__ */ defineTopic({
  slug: "reductions",
  title: "Reductions",
  summary: "Turn every question about one problem into a question about another, and impossibility flows along the arrow. Watch the halting problem make acceptance, emptiness and equivalence undecidable.",
  category: "computability",
  difficulty: "core",
  minutes: 12,
  tags: ["reduction", "mapping reduction", "undecidable", "halting problem", "A_TM", "E_TM", "EQ_TM", "computability"],
  load: () => import("./lesson"),
});
