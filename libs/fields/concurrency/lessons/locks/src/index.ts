import { defineTopic } from "@cs/concurrency-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const locks = /* @__PURE__ */ defineTopic({
  slug: "locks",
  title: "Locks",
  summary: "Let one in at a time. Build a lock in twenty lines, see why it has to cover the read as well as the write, and keep it from slowing everybody down.",
  category: "locks",
  difficulty: "core",
  minutes: 12,
  tags: ["concurrency", "lock", "mutex", "mutual exclusion", "critical section", "synchronized", "monitor", "read-write lock", "RWLock", "row lock", "select for update", "advisory lock", "distributed lock", "contention", "granularity", "try finally", "thread safety"],
  load: () => import("./lesson"),
});
