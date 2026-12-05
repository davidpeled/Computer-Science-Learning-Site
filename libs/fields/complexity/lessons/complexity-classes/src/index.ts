import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const complexityClasses = /* @__PURE__ */ defineTopic({
  slug: "complexity-classes",
  title: "What a complexity class is",
  summary: "Problems, not programs: how P, NP, PSPACE and the rest sort every yes/no question by the time or memory the best possible program needs.",
  category: "foundations",
  difficulty: "intro",
  minutes: 12,
  tags: ["complexity class", "decision problem", "P", "NP", "PSPACE", "polynomial time", "hierarchy theorem"],
  load: () => import("./lesson"),
});
