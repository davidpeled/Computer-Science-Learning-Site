import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const observer = /* @__PURE__ */ defineTopic({
  slug: "observer",
  title: "Observer",
  summary: "Let one object announce its changes to any number of others, without knowing who they are or what they do.",
  category: "behavioral",
  difficulty: "core",
  minutes: 9,
  tags: ["listener", "subscribe", "notify", "events", "reactive"],
  load: () => import("./lesson"),
});
