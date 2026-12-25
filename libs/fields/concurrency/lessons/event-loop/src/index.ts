import { defineTopic } from "@cs/concurrency-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const eventLoop = /* @__PURE__ */ defineTopic({
  slug: "event-loop",
  title: "The event loop and async/await",
  summary: "How one thread keeps a page alive while it waits for ten things: a line of callbacks, a loop that takes the next one, and an await that steps out of the way.",
  category: "taking-turns",
  difficulty: "intro",
  minutes: 12,
  tags: ["concurrency", "event loop", "async", "await", "promise", "promises", "microtask", "macrotask", "task queue", "call stack", "setTimeout", "callback", "single thread", "Promise.all", "parallel", "blocking", "javascript", "node", "asynchronous"],
  load: () => import("./lesson"),
});
