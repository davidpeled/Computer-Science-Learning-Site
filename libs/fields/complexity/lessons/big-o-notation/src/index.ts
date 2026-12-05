import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const bigONotation = /* @__PURE__ */ defineTopic({
  slug: "big-o-notation",
  title: "Big O and little o",
  summary: "How to describe the cost of code by how it grows: drop the constants, keep the shape, and say how tight the bound is.",
  category: "foundations",
  difficulty: "intro",
  minutes: 12,
  tags: ["Big O", "little o", "Theta", "Omega", "asymptotic", "upper bound"],
  load: () => import("./lesson"),
});
