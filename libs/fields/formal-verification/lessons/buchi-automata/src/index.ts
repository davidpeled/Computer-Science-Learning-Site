import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const buchiAutomata = /* @__PURE__ */ defineTopic({
  slug: "buchi-automata",
  title: "Büchi automata and model checking",
  summary: "An automaton that reads words without an end. Build one that looks for a broken promise, run it alongside the system, and a circle through an accepting state is the bug.",
  category: "model-checking",
  difficulty: "deep",
  minutes: 14,
  tags: ["Büchi automaton", "omega-automaton", "infinite word", "omega-regular", "LTL model checking", "product", "accepting cycle", "nested depth-first search", "counterexample", "lasso", "emptiness check", "SPIN", "liveness", "automata-theoretic"],
  load: () => import("./lesson"),
});
