import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const proxy = /* @__PURE__ */ defineTopic({
  slug: "proxy",
  title: "Proxy",
  summary: "Put a stand-in with the same interface in front of an object, to cache, delay, guard or log calls without callers noticing.",
  category: "structural",
  difficulty: "core",
  minutes: 8,
  tags: ["proxy", "caching", "lazy loading", "access control", "stand-in", "surrogate", "wrapper"],
  load: () => import("./lesson"),
});
