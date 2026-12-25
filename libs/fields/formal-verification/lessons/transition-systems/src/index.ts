import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const transitionSystems = /* @__PURE__ */ defineTopic({
  slug: "transition-systems",
  title: "Transition systems",
  summary: "Turn a program into states and moves, then let a search visit every one: it finds the shortest way to a bug in a broken lock, and proves that Peterson's lock has none.",
  category: "foundations",
  difficulty: "core",
  minutes: 12,
  tags: ["transition system", "state space", "Kripke structure", "reachability", "model", "model checking", "invariant", "mutual exclusion", "Peterson", "lock", "spinlock", "test and set", "state explosion", "abstraction", "TLA+"],
  load: () => import("./lesson"),
});
