import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const dfa = /* @__PURE__ */ defineTopic({
  slug: "dfa",
  title: "Deterministic finite automata",
  summary: "A machine with a few states and one arrow per symbol reads a string and says yes or no, here deciding whether a binary number is a multiple of 3.",
  category: "regular",
  difficulty: "intro",
  minutes: 9,
  tags: ["DFA", "finite automaton", "state machine", "regular language", "transition function", "accepting state", "lexer"],
  load: () => import("./lesson"),
});
