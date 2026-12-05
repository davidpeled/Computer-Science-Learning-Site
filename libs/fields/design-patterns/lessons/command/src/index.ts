import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const command = /* @__PURE__ */ defineTopic({
  slug: "command",
  title: "Command",
  summary: "Turn an action into an object you can store, pass around and undo, which is how editors get their undo button.",
  category: "behavioral",
  difficulty: "core",
  minutes: 10,
  tags: ["command", "undo", "redo", "history", "action", "queue", "macro", "editor"],
  load: () => import("./lesson"),
});
