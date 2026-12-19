import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const dpll = /* @__PURE__ */ defineTopic({
  slug: "dpll",
  title: "SAT solving with DPLL",
  summary: "How a SAT solver finds values that make every clause true without trying all 2ⁿ of them: guess a variable, follow the values the clauses force, and back up on a conflict.",
  category: "reasoning",
  difficulty: "core",
  minutes: 12,
  tags: ["SAT", "SAT solver", "DPLL", "unit propagation", "backtracking", "CNF", "clauses", "CDCL", "satisfiability", "dependency resolution"],
  load: () => import("./lesson"),
});
