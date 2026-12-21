import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const basicBlocks = /* @__PURE__ */ defineTopic({
  slug: "basic-blocks",
  title: "Basic blocks and flow graphs",
  summary: "How a compiler cuts three-address code at its leaders into basic blocks, straight runs with one way in and one way out, and joins them into the flow graph where it finds the loops.",
  category: "back-end",
  difficulty: "core",
  minutes: 10,
  tags: ["basic block", "leader", "flow graph", "control-flow graph", "cfg", "back edge", "loop", "three-address code", "optimization"],
  load: () => import("./lesson"),
});
