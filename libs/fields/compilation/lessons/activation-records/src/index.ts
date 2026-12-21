import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const activationRecords = /* @__PURE__ */ defineTopic({
  slug: "activation-records",
  title: "Activation records",
  summary: "What a running program keeps for each call: a record on the run-time stack with the arguments, the result, a link to the caller and where to resume, pushed on every call and popped on every return.",
  category: "back-end",
  difficulty: "core",
  minutes: 10,
  tags: ["activation record", "stack frame", "run-time stack", "call stack", "calling sequence", "control link", "access link", "recursion", "heap", "run-time environment"],
  load: () => import("./lesson"),
});
