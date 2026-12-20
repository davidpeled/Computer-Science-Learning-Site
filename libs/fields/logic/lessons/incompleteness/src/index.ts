import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const incompleteness = /* @__PURE__ */ defineTopic({
  slug: "incompleteness",
  title: "Gödel's incompleteness theorem",
  summary: "How formulas become numbers, how a diagonal argument builds a sentence that says “I am not provable”, and why every consistent, computable set of axioms for arithmetic leaves some true sentences unproved.",
  category: "limits",
  difficulty: "deep",
  minutes: 15,
  tags: ["Gödel", "incompleteness theorem", "Gödel numbering", "arithmetization", "diagonal argument", "diagonal lemma", "self-reference", "provability", "consistency", "Peano arithmetic", "undecidability"],
  load: () => import("./lesson"),
});
