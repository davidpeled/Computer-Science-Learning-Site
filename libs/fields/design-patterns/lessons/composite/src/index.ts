import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const composite = /* @__PURE__ */ defineTopic({
  slug: "composite",
  title: "Composite",
  summary: "Treat one object and a whole group of them the same way, so code can work on a tree without asking what each part is.",
  category: "structural",
  difficulty: "core",
  minutes: 8,
  tags: ["composite", "tree", "recursion", "part-whole", "folders and files", "DOM", "UI tree"],
  load: () => import("./lesson"),
});
