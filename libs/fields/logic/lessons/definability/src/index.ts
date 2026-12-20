import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const definability = /* @__PURE__ */ defineTopic({
  slug: "definability",
  title: "Definability",
  summary: "Which sets a formula can single out in a structure, why a symmetry of the structure proves that some sets cannot be defined, and what first-order and second-order logic can and cannot define.",
  category: "limits",
  difficulty: "deep",
  minutes: 12,
  tags: ["definability", "definable set", "automorphism", "symmetry", "first-order logic", "second-order logic", "Tarski's undefinability theorem", "connectivity", "finiteness", "expressive power", "query language"],
  load: () => import("./lesson"),
});
