import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const localization = /* @__PURE__ */ defineTopic({
  slug: "localization",
  title: "Localization",
  summary: "Keep text out of the code: ask for a message by key and let the active language's catalog answer.",
  category: "frontend-architecture",
  difficulty: "intro",
  minutes: 9,
  tags: ["frontend","localization","i18n","translation","plurals","japanese","intl"],
  load: () => import("./lesson"),
});
