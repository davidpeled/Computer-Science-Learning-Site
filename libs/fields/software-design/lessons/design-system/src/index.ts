import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const designSystem = /* @__PURE__ */ defineTopic({
  slug: "design-system",
  title: "Design system",
  summary: "Name design decisions once as tokens, build components from them, and every screen stays consistent.",
  category: "frontend-architecture",
  difficulty: "intro",
  minutes: 8,
  tags: ["frontend","design system","design tokens","theming","components","consistency"],
  load: () => import("./lesson"),
});
