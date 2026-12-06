import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const nfa = /* @__PURE__ */ defineTopic({
  slug: "nfa",
  title: "Nondeterministic finite automata",
  summary: "A machine that may have several arrows for a symbol, or none, and free ε-moves: it accepts if any of its guesses works, and a set of states is enough to follow them all at once.",
  category: "regular",
  difficulty: "core",
  minutes: 9,
  tags: ["NFA", "nondeterminism", "epsilon transition", "ε-closure", "finite automaton", "regular language", "regex engine"],
  load: () => import("./lesson"),
});
