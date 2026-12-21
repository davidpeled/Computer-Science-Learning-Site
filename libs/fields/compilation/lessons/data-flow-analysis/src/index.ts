import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const dataFlowAnalysis = /* @__PURE__ */ defineTopic({
  slug: "data-flow-analysis",
  title: "Data-flow analysis",
  summary: "How a compiler learns facts about every point of a program at once, by solving equations over the flow graph until nothing changes, shown with live variables.",
  category: "back-end",
  difficulty: "advanced",
  minutes: 12,
  tags: ["data-flow analysis", "liveness", "live variables", "fixpoint", "reaching definitions", "dead code", "optimization", "flow graph"],
  load: () => import("./lesson"),
});
