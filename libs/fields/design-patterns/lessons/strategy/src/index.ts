import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const strategy = /* @__PURE__ */ defineTopic({
  slug: "strategy",
  title: "Strategy",
  summary: "Swap how an object makes a decision, even while it runs, without touching the object itself.",
  category: "behavioral",
  difficulty: "core",
  minutes: 8,
  tags: ["rock paper scissors", "polymorphism", "if else", "interface"],
  load: () => import("./lesson"),
});
