import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const factoryMethod = /* @__PURE__ */ defineTopic({
  slug: "factory-method",
  title: "Factory Method",
  summary: "Let subclasses choose which object gets created, so adding a new kind never means editing the code that uses it.",
  category: "creational",
  difficulty: "core",
  minutes: 9,
  tags: ["factory", "creational", "subclass", "polymorphism", "interface"],
  load: () => import("./lesson"),
});
