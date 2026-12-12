import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const decidableLanguages = /* @__PURE__ */ defineTopic({
  slug: "decidable-languages",
  title: "Decidable and recognizable languages",
  summary: "A machine that always stops decides its language; one that may run forever on a no only recognizes it. Why the difference matters, and why two recognizers make a decider.",
  category: "computability",
  difficulty: "core",
  minutes: 11,
  tags: ["decidable", "recognizable", "recursively enumerable", "co-recognizable", "decider", "recognizer", "dovetailing", "Turing machine"],
  load: () => import("./lesson"),
});
