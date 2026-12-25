import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const interleavings = /* @__PURE__ */ defineTopic({
  slug: "interleavings",
  title: "Introduction to formal verification",
  summary: "Why a bug can pass every test: two requests that run at once can take turns in many orders. See every order, find the ones that go wrong, and meet the two ways to prove there are none.",
  category: "foundations",
  difficulty: "intro",
  minutes: 12,
  tags: ["formal verification", "formal methods", "concurrency", "interleaving", "race condition", "lost update", "threads", "atomic", "lock", "mutex", "testing", "model checking", "program proof", "correctness", "specification"],
  load: () => import("./lesson"),
});
