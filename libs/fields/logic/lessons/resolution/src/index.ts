import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const resolution = /* @__PURE__ */ defineTopic({
  slug: "resolution",
  title: "Resolution",
  summary: "One rule that proves things by machine: cancel a variable against its negation in two clauses, and keep going until the clauses contradict themselves.",
  category: "reasoning",
  difficulty: "core",
  minutes: 11,
  tags: ["resolution", "proof", "refutation", "empty clause", "clauses", "CNF", "theorem proving", "Prolog", "unsatisfiable"],
  load: () => import("./lesson"),
});
