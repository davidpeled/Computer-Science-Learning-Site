import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const componentization = /* @__PURE__ */ defineTopic({
  slug: "componentization",
  title: "Componentization",
  summary: "Split a screen into small components that do one job each, take props and compose into bigger ones.",
  category: "frontend-architecture",
  difficulty: "intro",
  minutes: 8,
  tags: ["frontend","components","props","composition","react","reuse"],
  load: () => import("./lesson"),
});
