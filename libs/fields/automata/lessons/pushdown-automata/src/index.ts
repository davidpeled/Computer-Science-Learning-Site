import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const pushdownAutomata = /* @__PURE__ */ defineTopic({
  slug: "pushdown-automata",
  title: "Pushdown automata",
  summary: "How a finite automaton with a stack can count and match nested pairs, watched step by step as it accepts aⁿbⁿ, the language no DFA can recognize.",
  category: "context-free",
  difficulty: "core",
  minutes: 10,
  tags: ["pushdown automaton", "PDA", "stack", "context-free language", "context-free grammar", "aⁿbⁿ", "parser", "nondeterminism"],
  load: () => import("./lesson"),
});
