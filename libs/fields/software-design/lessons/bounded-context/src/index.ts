import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const boundedContext = /* @__PURE__ */ defineTopic({
  slug: "bounded-context",
  title: "Bounded context",
  summary: "Give each area of the business its own model and words, and let areas talk only through small messages.",
  category: "domain-driven-design",
  difficulty: "core",
  minutes: 6,
  tags: ["ddd", "domain-driven design", "context map", "translation", "events", "ubiquitous language"],
  load: () => import("./lesson"),
});
