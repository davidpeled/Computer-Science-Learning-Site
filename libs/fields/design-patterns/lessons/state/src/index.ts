import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const state = /* @__PURE__ */ defineTopic({
  slug: "state",
  title: "State",
  summary: "Let an object change how it behaves when its situation changes, by handing each situation its own class instead of a growing switch.",
  category: "behavioral",
  difficulty: "core",
  minutes: 9,
  tags: ["state", "state machine", "finite state machine", "status", "workflow", "switch", "transitions"],
  load: () => import("./lesson"),
});
