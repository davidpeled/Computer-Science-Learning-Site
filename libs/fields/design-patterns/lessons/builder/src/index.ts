import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const builder = /* @__PURE__ */ defineTopic({
  slug: "builder",
  title: "Builder",
  summary: "Assemble an object with many optional parts one readable step at a time, and only get it back once it is complete.",
  category: "creational",
  difficulty: "core",
  minutes: 9,
  tags: ["search query", "fluent", "constructor", "optional parameters", "immutable"],
  load: () => import("./lesson"),
});
