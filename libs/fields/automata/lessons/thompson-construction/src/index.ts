import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const thompsonConstruction = /* @__PURE__ */ defineTopic({
  slug: "thompson-construction",
  title: "Regex to NFA: Thompson's construction",
  summary: "Build an NFA for any regular expression from four small pieces (a symbol, a choice, a repeat and a sequence) glued together with ε-arrows, from the inside out.",
  category: "regular",
  difficulty: "core",
  minutes: 10,
  tags: ["Thompson's construction", "regular expression", "regex", "NFA", "ε-transition", "regex engine", "compiler"],
  load: () => import("./lesson"),
});
