import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const productConstruction = /* @__PURE__ */ defineTopic({
  slug: "product-construction",
  title: "Running two automata at once: the product construction",
  summary: "How pairs of states turn two machines into one that runs both, giving “and”, “or” and “but not” of two languages, and how the same trick finds a bug in a system.",
  category: "regular",
  difficulty: "core",
  minutes: 12,
  tags: ["product automaton", "product construction", "intersection", "union", "difference", "closure properties", "regular languages", "emptiness", "equivalence", "model checking", "safety property", "counterexample", "state explosion"],
  load: () => import("./lesson"),
});
