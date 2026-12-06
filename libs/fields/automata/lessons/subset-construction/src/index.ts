import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const subsetConstruction = /* @__PURE__ */ defineTopic({
  slug: "subset-construction",
  title: "NFA to DFA: the subset construction",
  summary: "Turn any NFA into a DFA that accepts the same strings, by making each set of NFA states one DFA state, built one new set at a time.",
  category: "regular",
  difficulty: "core",
  minutes: 10,
  tags: ["subset construction", "powerset construction", "NFA to DFA", "determinization", "ε-closure", "regex engine", "lexer generator"],
  load: () => import("./lesson"),
});
