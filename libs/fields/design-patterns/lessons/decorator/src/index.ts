import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const decorator = /* @__PURE__ */ defineTopic({
  slug: "decorator",
  title: "Decorator",
  summary: "Add logging, retries or any extra behavior to an object by wrapping it, without changing its class.",
  category: "structural",
  difficulty: "core",
  minutes: 9,
  tags: ["wrapper", "middleware", "composition", "http client", "interface"],
  load: () => import("./lesson"),
});
