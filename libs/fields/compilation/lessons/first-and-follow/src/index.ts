import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const firstAndFollow = /* @__PURE__ */ defineTopic({
  slug: "first-and-follow",
  title: "FIRST and FOLLOW",
  summary: "Which tokens can start a piece of the grammar, and which can come right after it: the two sets every predictive and SLR parser is built from, computed as a fixpoint.",
  category: "front-end",
  difficulty: "core",
  minutes: 11,
  tags: ["first set", "follow set", "nullable", "epsilon", "fixpoint", "grammar", "ll(1)", "slr", "predictive parsing"],
  load: () => import("./lesson"),
});
