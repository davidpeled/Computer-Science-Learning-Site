import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const threeAddressCode = /* @__PURE__ */ defineTopic({
  slug: "three-address-code",
  title: "Three-address code",
  summary: "TODO: one plain sentence — what will the reader understand after this lesson?",
  category: "translation",
  difficulty: "intro",
  minutes: 8,
  tags: [],
  load: () => import("./lesson"),
});
