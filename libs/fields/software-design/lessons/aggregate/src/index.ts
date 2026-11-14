import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const aggregate = /* @__PURE__ */ defineTopic({
  slug: "aggregate",
  title: "Aggregate",
  summary: "Group the objects that must always agree into one unit, and let only one of them, the root, accept changes.",
  category: "domain-driven-design",
  difficulty: "core",
  minutes: 8,
  tags: ["ddd", "domain-driven design", "aggregate root", "consistency", "invariant", "repository", "value object"],
  load: () => import("./lesson"),
});
