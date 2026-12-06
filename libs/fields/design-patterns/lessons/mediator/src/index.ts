import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const mediator = /* @__PURE__ */ defineTopic({
  slug: "mediator",
  title: "Mediator",
  summary: "Let a group of objects talk through one coordinator instead of to each other, so the rules of how they interact live in one place.",
  category: "behavioral",
  difficulty: "core",
  minutes: 8,
  tags: ["mediator", "coordinator", "form", "widgets", "decoupling", "control tower", "events"],
  load: () => import("./lesson"),
});
