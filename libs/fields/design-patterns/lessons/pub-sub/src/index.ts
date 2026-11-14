import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const pubSub = /* @__PURE__ */ defineTopic({
  slug: "pub-sub",
  title: "Publish-Subscribe",
  summary: "Put a message broker between senders and receivers, so neither side knows the other exists.",
  category: "behavioral",
  difficulty: "core",
  minutes: 9,
  tags: ["event bus", "message broker", "topic", "events", "decoupling", "pub/sub"],
  load: () => import("./lesson"),
});
