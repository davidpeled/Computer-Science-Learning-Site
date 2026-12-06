import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const pumpingLemma = /* @__PURE__ */ defineTopic({
  slug: "pumping-lemma",
  title: "The pumping lemma",
  summary: "Why every long enough string a DFA accepts runs around a loop, and how to turn that into a game you win to prove a language such as aⁿbⁿ is not regular.",
  category: "regular",
  difficulty: "deep",
  minutes: 11,
  tags: ["pumping lemma", "regular language", "non-regular", "pigeonhole principle", "proof by contradiction", "aⁿbⁿ", "DFA"],
  load: () => import("./lesson"),
});
