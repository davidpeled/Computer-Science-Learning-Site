import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const soundnessAndCompleteness = /* @__PURE__ */ defineTopic({
  slug: "soundness-and-completeness",
  title: "Soundness and completeness",
  summary: "Why the propositional calculus proves exactly the tautologies: every proved line is true wherever its hypotheses are (soundness), and every tautology has a proof (completeness, by Kalmár's argument).",
  category: "propositional",
  difficulty: "core",
  minutes: 14,
  tags: ["soundness", "completeness", "Kalmár", "proof by cases", "tautology", "semantic consequence", "⊨", "⊢", "consistency", "propositional calculus"],
  load: () => import("./lesson"),
});
