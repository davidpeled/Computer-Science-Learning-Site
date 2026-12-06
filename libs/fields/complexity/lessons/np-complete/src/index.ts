import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const npComplete = /* @__PURE__ */ defineTopic({
  slug: "np-complete",
  title: "NP-complete",
  summary: "The hardest problems in NP, tied together by reductions: watch a formula turn into a graph, and see why one fast algorithm for any of them would make P = NP.",
  category: "time",
  difficulty: "core",
  minutes: 14,
  tags: ["NP-complete", "reduction", "Cook–Levin", "SAT", "clique", "polynomial-time reduction"],
  load: () => import("./lesson"),
});
