import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const smtSolving = /* @__PURE__ */ defineTopic({
  slug: "smt-solving",
  title: "SMT solving",
  summary: "How a solver proves claims about numbers: a SAT solver picks which facts are true, a second solver checks whether numbers can agree, and every “no” teaches the first one something.",
  category: "program-proofs",
  difficulty: "deep",
  minutes: 13,
  tags: ["SMT", "satisfiability modulo theories", "SMT solver", "Z3", "cvc5", "DPLL(T)", "CDCL(T)", "theory solver", "difference logic", "negative cycle", "Bellman-Ford", "bit-vector", "overflow", "constraint solving", "scheduling", "SMT-LIB"],
  load: () => import("./lesson"),
});
