import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const memento = /* @__PURE__ */ defineTopic({
  slug: "memento",
  title: "Memento",
  summary: "Capture an object's state in a sealed snapshot that others can keep and hand back later, the simplest way to build Undo.",
  category: "behavioral",
  difficulty: "core",
  minutes: 8,
  tags: ["memento", "undo", "snapshot", "checkpoint", "rollback", "history", "save state"],
  load: () => import("./lesson"),
});
