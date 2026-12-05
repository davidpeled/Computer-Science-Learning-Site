import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const npHard = /* @__PURE__ */ defineTopic({
  slug: "np-hard",
  title: "NP-hard",
  summary: "At least as hard as everything in NP, whether or not the problem is in NP itself: from the traveling salesperson to the halting problem.",
  category: "time",
  difficulty: "core",
  minutes: 12,
  tags: ["NP-hard", "reduction", "traveling salesperson", "Hamiltonian cycle", "halting problem", "optimization"],
  load: () => import("./lesson"),
});
