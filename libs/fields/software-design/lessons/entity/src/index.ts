import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const entity = /* @__PURE__ */ defineTopic({
  slug: "entity",
  title: "Entity",
  summary: "An object with an identity: its details can change over time and it is still the same thing.",
  category: "domain-driven-design",
  difficulty: "intro",
  minutes: 6,
  tags: ["ddd", "domain-driven design", "identity", "equality", "id"],
  load: () => import("./lesson"),
});
