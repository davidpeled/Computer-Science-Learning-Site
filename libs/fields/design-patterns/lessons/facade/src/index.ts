import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const facade = /* @__PURE__ */ defineTopic({
  slug: "facade",
  title: "Facade",
  summary: "Give a tangle of classes one simple front door, so callers ask for what they want instead of running every step themselves.",
  category: "structural",
  difficulty: "intro",
  minutes: 8,
  tags: ["facade", "front door", "simplify", "subsystem", "service layer", "API", "orchestration"],
  load: () => import("./lesson"),
});
