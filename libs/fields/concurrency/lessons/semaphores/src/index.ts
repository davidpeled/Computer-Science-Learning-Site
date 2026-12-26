import { defineTopic } from "@cs/concurrency-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const semaphores = /* @__PURE__ */ defineTopic({
  slug: "semaphores",
  title: "Semaphores",
  summary: "A thousand downloads at once bring a server down, and one at a time takes all day. A semaphore lets a few run together and starts the next as soon as one is done.",
  category: "limits-and-queues",
  difficulty: "core",
  minutes: 10,
  tags: ["concurrency", "semaphore", "permits", "counting semaphore", "limit", "concurrency limit", "worker pool", "thread pool", "connection pool", "p-limit", "throttle", "rate limit", "Promise.all", "batch", "bulkhead", "too many requests"],
  load: () => import("./lesson"),
});
