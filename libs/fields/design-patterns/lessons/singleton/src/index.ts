import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const singleton = /* @__PURE__ */ defineTopic({
  slug: "singleton",
  title: "Singleton",
  summary: "Make sure a class has exactly one instance that everyone shares, and learn why that convenience is also a trap.",
  category: "creational",
  difficulty: "intro",
  minutes: 8,
  tags: ["singleton", "single instance", "global", "shared state", "config", "getInstance", "module"],
  load: () => import("./lesson"),
});
