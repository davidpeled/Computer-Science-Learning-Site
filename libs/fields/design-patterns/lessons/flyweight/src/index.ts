import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const flyweight = /* @__PURE__ */ defineTopic({
  slug: "flyweight",
  title: "Flyweight",
  summary: "Share the common, unchanging part of many similar objects, so thousands of them cost little more memory than a few.",
  category: "structural",
  difficulty: "deep",
  minutes: 8,
  tags: ["flyweight", "memory", "sharing", "intrinsic state", "extrinsic state", "cache", "instancing"],
  load: () => import("./lesson"),
});
