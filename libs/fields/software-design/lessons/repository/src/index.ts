import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const repository = /* @__PURE__ */ defineTopic({
  slug: "repository",
  title: "Repository",
  summary: "Load and save whole aggregates as if they were a collection, without the business code knowing about storage.",
  category: "domain-driven-design",
  difficulty: "core",
  minutes: 6,
  tags: ["ddd", "domain-driven design", "persistence", "port", "adapter", "collection"],
  load: () => import("./lesson"),
});
