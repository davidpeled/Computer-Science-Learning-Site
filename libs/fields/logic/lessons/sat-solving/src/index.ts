import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const satSolving = /* @__PURE__ */ defineTopic({
  slug: "sat-solving",
  title: "SAT solving with DPLL",
  summary: "How a solver finds values that make a formula true without trying every row: follow what is forced, guess only when nothing is, back up on a conflict, and what it means when every guess fails.",
  category: "propositional",
  difficulty: "core",
  minutes: 13,
  tags: ["SAT", "satisfiability", "SAT solver", "DPLL", "unit propagation", "backtracking", "CNF", "clause", "literal", "conflict", "CDCL", "clause learning", "UNSAT", "dependency resolution", "bounded model checking"],
  load: () => import("./lesson"),
});
