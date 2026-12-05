import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const constantTime = /* @__PURE__ */ defineTopic({
  slug: "constant-time",
  title: "Constant time O(1)",
  summary: "Work that takes the same few steps whether the input has ten items or ten million.",
  category: "time",
  difficulty: "intro",
  minutes: 6,
  tags: ["O(1)", "array index", "hash lookup"],
  load: () => import("./lesson"),
});
