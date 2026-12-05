import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const adapter = /* @__PURE__ */ defineTopic({
  slug: "adapter",
  title: "Adapter",
  summary: "Make a class you cannot change fit the interface your code expects, by putting a small translator in between.",
  category: "structural",
  difficulty: "core",
  minutes: 8,
  tags: ["adapter", "wrapper", "translator", "third-party", "legacy", "interface", "integration"],
  load: () => import("./lesson"),
});
