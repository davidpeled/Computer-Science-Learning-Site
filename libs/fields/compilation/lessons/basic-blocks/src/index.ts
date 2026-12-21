import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const basicBlocks = /* @__PURE__ */ defineTopic({
  slug: "basic-blocks",
  title: "Basic blocks and flow graphs",
  summary: "TODO: one plain sentence — what will the reader understand after this lesson?",
  category: "back-end",
  difficulty: "intro",
  minutes: 8,
  tags: [],
  load: () => import("./lesson"),
});
