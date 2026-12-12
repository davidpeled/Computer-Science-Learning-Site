import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const cflPumpingLemma = /* @__PURE__ */ defineTopic({
  slug: "cfl-pumping-lemma",
  title: "The pumping lemma for context-free languages",
  summary: "Why a long string of a context-free language has two pieces that pump together, and how to win the game that proves aⁿbⁿcⁿ is beyond every grammar and pushdown automaton.",
  category: "context-free",
  difficulty: "deep",
  minutes: 12,
  tags: ["pumping lemma", "context-free language", "not context-free", "parse tree", "pigeonhole principle", "proof by contradiction", "aⁿbⁿcⁿ"],
  load: () => import("./lesson"),
});
