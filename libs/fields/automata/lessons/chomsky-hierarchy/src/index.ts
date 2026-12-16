import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const chomskyHierarchy = /* @__PURE__ */ defineTopic({
  slug: "chomsky-hierarchy",
  title: "The Chomsky hierarchy",
  summary:
    "The four levels of languages, from regular to recursively enumerable: the grammar and the machine for each, the language that separates each level from the next, and where the site teaches every one.",
  category: "foundations",
  difficulty: "intro",
  minutes: 12,
  tags: ["Chomsky hierarchy", "regular", "context-free", "context-sensitive", "recursively enumerable", "grammar", "linear-bounded automaton", "aⁿbⁿcⁿ"],
  load: () => import("./lesson"),
});
