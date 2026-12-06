import { defineTopic } from "@cs/design-patterns-shared";

// Pure annotation: lets production builds drop a topic that is still in `drafts`.
export const bridge = /* @__PURE__ */ defineTopic({
  slug: "bridge",
  title: "Bridge",
  summary: "Split a class that varies in two ways into two hierarchies joined by a reference, so each side grows without multiplying the other.",
  category: "structural",
  difficulty: "deep",
  minutes: 9,
  tags: ["bridge", "composition over inheritance", "two dimensions", "class explosion", "abstraction", "implementation", "drivers"],
  load: () => import("./lesson"),
});
