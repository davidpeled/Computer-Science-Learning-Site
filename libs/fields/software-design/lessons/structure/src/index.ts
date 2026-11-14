import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const structure = /* @__PURE__ */ defineTopic({
  slug: "structure",
  title: "Structure",
  summary: "Separate business rules, use cases and external tools with domain, application and infrastructure layers.",
  category: "domain-driven-design",
  difficulty: "intro",
  minutes: 8,
  tags: ["ddd", "domain-driven design", "layers", "infrastructure", "application", "dependency inversion"],
  load: () => import("./lesson"),
});
