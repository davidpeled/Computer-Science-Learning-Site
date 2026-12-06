import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const prototype = /* @__PURE__ */ defineTopic({
  slug: "prototype",
  title: "Prototype",
  summary: "Make new objects by copying a ready-made example, and learn why the copy has to be deep enough not to share state.",
  category: "creational",
  difficulty: "core",
  minutes: 8,
  tags: ["prototype", "clone", "copy", "deep copy", "shallow copy", "structuredClone", "presets", "templates"],
  load: () => import("./lesson"),
});
