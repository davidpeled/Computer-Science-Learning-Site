import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const temporalLogic = /* @__PURE__ */ defineTopic({
  slug: "temporal-logic",
  title: "Temporal logic: LTL and CTL",
  summary: "Write “every request is answered” and “you can always get back home” so exactly that a machine can check them, and watch both checks run: one on a single endless run, one on a whole map of states.",
  category: "model-checking",
  difficulty: "core",
  minutes: 14,
  tags: ["temporal logic", "LTL", "CTL", "linear time", "branching time", "always", "eventually", "until", "next", "path quantifier", "model checking", "labeling algorithm", "fixpoint", "specification", "NuSMV", "SPIN", "TLA+"],
  load: () => import("./lesson"),
});
