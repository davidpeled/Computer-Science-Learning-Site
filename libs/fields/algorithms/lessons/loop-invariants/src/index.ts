import { defineTopic } from "@cs/algorithms-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const loopInvariants = /* @__PURE__ */ defineTopic({
  slug: "loop-invariants",
  title: "Loop invariants",
  summary: "Prove that a loop is right with one sentence that stays true on every round, and use the same sentence to find the exact line where a wrong loop goes wrong.",
  category: "correctness",
  difficulty: "core",
  minutes: 12,
  tags: ["loop invariant", "correctness", "proof", "initialization", "maintenance", "termination", "loop variant", "assertion", "binary search", "off by one", "partial correctness", "total correctness"],
  load: () => import("./lesson"),
});
