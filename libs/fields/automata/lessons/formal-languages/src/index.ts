import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const formalLanguages = /* @__PURE__ */ defineTopic({
  slug: "formal-languages",
  title: "Alphabets, strings and languages",
  summary: "What an alphabet, a string and a language are, why a language is just a set of strings, and the ladder of machines (the Chomsky hierarchy) that can recognize them.",
  category: "foundations",
  difficulty: "intro",
  minutes: 8,
  tags: ["alphabet", "string", "language", "Kleene star", "Σ*", "empty string", "Chomsky hierarchy", "formal language"],
  load: () => import("./lesson"),
});
