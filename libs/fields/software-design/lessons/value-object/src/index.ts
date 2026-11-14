import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const valueObject = /* @__PURE__ */ defineTopic({
  slug: "value-object",
  title: "Value object",
  summary: "A small immutable object defined by its values, with no identity, that keeps its own rules.",
  category: "domain-driven-design",
  difficulty: "intro",
  minutes: 6,
  tags: ["ddd", "domain-driven design", "immutable", "equality", "money"],
  load: () => import("./lesson"),
});
