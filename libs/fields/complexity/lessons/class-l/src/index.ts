import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classL = /* @__PURE__ */ defineTopic({
  slug: "class-l",
  title: "L: logarithmic space",
  summary: "Problems a program answers with a few counters and pointers, about log n bits of scratch memory, however big the input is.",
  category: "space",
  difficulty: "core",
  minutes: 9,
  tags: ["L", "LOGSPACE", "logarithmic space", "streaming", "balanced brackets", "space complexity"],
  load: () => import("./lesson"),
});
