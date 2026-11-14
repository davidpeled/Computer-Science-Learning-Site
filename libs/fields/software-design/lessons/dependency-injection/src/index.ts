import { defineTopic } from "@cs/software-design-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const dependencyInjection = /* @__PURE__ */ defineTopic({
  slug: "dependency-injection",
  title: "Dependency Injection",
  summary: "Hand a class what it needs from the outside instead of letting it build its own, so you can swap and test it.",
  category: "application-architecture",
  difficulty: "core",
  minutes: 7,
  tags: ["dependency injection", "di", "inversion of control", "ioc", "constructor injection", "composition root", "testing", "interface"],
  load: () => import("./lesson"),
});
