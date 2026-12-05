import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const linearTime = /* @__PURE__ */ defineTopic({
  slug: "linear-time",
  title: "Linear time O(n)",
  summary: "Touch every item once: twice the input, twice the work, the honest price of looking at everything.",
  category: "time",
  difficulty: "intro",
  minutes: 6,
  tags: ["O(n)", "single pass", "scan"],
  load: () => import("./lesson"),
});
