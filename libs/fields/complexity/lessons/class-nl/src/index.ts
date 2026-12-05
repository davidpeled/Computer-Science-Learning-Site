import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classNl = /* @__PURE__ */ defineTopic({
  slug: "class-nl",
  title: "NL: guessing in logarithmic space",
  summary: "Logarithmic memory plus lucky guesses: why finding a path through one-way roads is the problem that defines NL, and what guessing buys.",
  category: "space",
  difficulty: "core",
  minutes: 10,
  tags: ["NL", "nondeterministic logspace", "reachability", "Savitch's theorem", "Immerman–Szelepcsényi", "2-SAT"],
  load: () => import("./lesson"),
});
