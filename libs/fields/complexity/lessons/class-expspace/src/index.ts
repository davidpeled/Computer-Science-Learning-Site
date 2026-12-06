import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classExpspace = /* @__PURE__ */ defineTopic({
  slug: "class-expspace",
  title: "EXPSPACE: exponential space",
  summary: "Problems that need exponentially much memory, and provably cannot do with less: regular expressions that may square a part of themselves.",
  category: "space",
  difficulty: "core",
  minutes: 9,
  tags: ["EXPSPACE", "exponential space", "space hierarchy", "regular expressions", "squaring"],
  load: () => import("./lesson"),
});
