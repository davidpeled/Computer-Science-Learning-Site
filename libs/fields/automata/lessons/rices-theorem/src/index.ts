import { defineTopic } from "@cs/automata-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const ricesTheorem = /* @__PURE__ */ defineTopic({
  slug: "rices-theorem",
  title: "Rice's theorem",
  summary: "Every question about what a program accepts, not how it is written, is undecidable unless the answer is the same for every program. One proof, and how to tell when it applies.",
  category: "computability",
  difficulty: "deep",
  minutes: 10,
  tags: ["Rice's theorem", "undecidable", "semantic property", "static analysis", "reduction", "computability"],
  load: () => import("./lesson"),
});
