import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classExptime = /* @__PURE__ */ defineTopic({
  slug: "class-exptime",
  title: "EXPTIME: exponential time",
  summary: "Problems that take 2^(n^k) steps, and some that provably cannot take fewer: solving a game by labeling every position from the end backward.",
  category: "time",
  difficulty: "core",
  minutes: 10,
  tags: ["EXPTIME", "exponential time", "time hierarchy", "games", "retrograde analysis", "chess"],
  load: () => import("./lesson"),
});
