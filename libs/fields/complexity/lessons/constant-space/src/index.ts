import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const constantSpace = /* @__PURE__ */ defineTopic({
  slug: "constant-space",
  title: "Constant memory O(1)",
  summary: "Doing the job with a few variables, however big the input: what “in place” really means.",
  category: "memory",
  difficulty: "intro",
  minutes: 6,
  tags: ["O(1) space", "in place", "two pointers"],
  load: () => import("./lesson"),
});
