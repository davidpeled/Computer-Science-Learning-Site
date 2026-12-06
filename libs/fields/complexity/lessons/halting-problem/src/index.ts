import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const haltingProblem = /* @__PURE__ */ defineTopic({
  slug: "halting-problem",
  title: "Halting problem",
  summary: "Why no program can tell, for every program and input, whether it will ever stop, and what that means for the tools that check your code.",
  category: "decidability",
  difficulty: "core",
  minutes: 9,
  tags: ["halting problem", "decidability", "undecidable", "Turing", "Rice's theorem", "proof by contradiction", "diagonalization", "computability"],
  load: () => import("./lesson"),
});
