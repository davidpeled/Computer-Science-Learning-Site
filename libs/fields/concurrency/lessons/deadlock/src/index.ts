import { defineTopic } from "@cs/concurrency-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const deadlock = /* @__PURE__ */ defineTopic({
  slug: "deadlock",
  title: "Deadlock",
  summary: "Two transfers, each holding what the other one needs, and nothing moves again. See how it happens, find it on a map of every situation, and make it impossible with one rule.",
  category: "locks",
  difficulty: "core",
  minutes: 11,
  tags: ["concurrency", "deadlock", "lock ordering", "circular wait", "wait-for graph", "Coffman conditions", "hold and wait", "livelock", "starvation", "dining philosophers", "timeout", "victim", "transaction", "retry", "hang", "frozen"],
  load: () => import("./lesson"),
});
