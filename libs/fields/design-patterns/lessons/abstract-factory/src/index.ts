import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const abstractFactory = /* @__PURE__ */ defineTopic({
  slug: "abstract-factory",
  title: "Abstract Factory",
  summary: "Create whole families of related objects through one interface, so the parts always match and callers never name a concrete class.",
  category: "creational",
  difficulty: "deep",
  minutes: 9,
  tags: ["abstract factory", "factory", "families", "themes", "platforms", "drivers", "creational"],
  load: () => import("./lesson"),
});
