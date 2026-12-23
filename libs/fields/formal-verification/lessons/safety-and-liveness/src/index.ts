import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const safetyAndLiveness = /* @__PURE__ */ defineTopic({
  slug: "safety-and-liveness",
  title: "Safety and liveness",
  summary: "“Nothing bad ever happens” and “something good does happen” are different promises. See why a lock can keep the first and break the second, and what a run that breaks each one looks like.",
  category: "foundations",
  difficulty: "core",
  minutes: 11,
  tags: ["safety", "liveness", "specification", "property", "invariant", "starvation", "deadlock", "livelock", "fairness", "counterexample", "lasso", "termination", "mutual exclusion", "progress"],
  load: () => import("./lesson"),
});
