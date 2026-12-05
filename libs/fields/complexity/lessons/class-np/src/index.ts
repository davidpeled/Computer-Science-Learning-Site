import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classNp = /* @__PURE__ */ defineTopic({
  slug: "class-np",
  title: "NP: checkable in polynomial time",
  summary: "The problems whose yes answers come with a proof you can check fast, even when finding that proof seems to need a search through everything.",
  category: "time",
  difficulty: "core",
  minutes: 12,
  tags: ["NP", "certificate", "verifier", "nondeterminism", "3-coloring", "P vs NP"],
  load: () => import("./lesson"),
});
