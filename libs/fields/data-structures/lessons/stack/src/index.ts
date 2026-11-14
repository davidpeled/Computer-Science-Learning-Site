import { defineTopic } from "@cs/data-structures-shared";

// Pure annotation: lets production builds drop a topic that is still a draft.
export const stack = /* @__PURE__ */ defineTopic({
  slug: "stack",
  title: "Stack",
  summary: "A pile where the last item you put on is the first one you take off, like a stack of pancakes.",
  category: "basics",
  difficulty: "intro",
  minutes: 6,
  tags: ["stack", "LIFO", "push", "pop", "undo", "call stack"],
  load: () => import("./lesson"),
});
