import { defineTopic } from "@cs/concurrency-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const raceConditions = /* @__PURE__ */ defineTopic({
  slug: "race-conditions",
  title: "Race conditions",
  summary: "The last seat sold twice, the search box that shows old results: learn the shape these bugs share, how to spot it in a review, and the fix for each.",
  category: "taking-turns",
  difficulty: "core",
  minutes: 12,
  tags: ["concurrency", "race condition", "data race", "check-then-act", "read-modify-write", "TOCTOU", "lost update", "atomic", "stale response", "overselling", "double booking", "search as you type", "AbortController", "unique index", "transaction", "await", "async bug"],
  load: () => import("./lesson"),
});
