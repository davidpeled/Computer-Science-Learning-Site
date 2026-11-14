import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const chainOfResponsibility = /* @__PURE__ */ defineTopic({
  slug: "chain-of-responsibility",
  title: "Chain of Responsibility",
  summary: "Pass a request along a line of small handlers, where each one either deals with it or hands it on.",
  category: "behavioral",
  difficulty: "core",
  minutes: 9,
  tags: ["validator", "middleware", "handler", "pipeline", "if else"],
  load: () => import("./lesson"),
});
