import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const herbrandStructures = /* @__PURE__ */ defineTopic({
  slug: "herbrand-structures",
  title: "Herbrand structures",
  summary: "Structures whose elements are exactly the names of the language, why a database is one, and how the least Herbrand model of a set of rules is computed round by round until nothing new appears.",
  category: "models",
  difficulty: "deep",
  minutes: 12,
  tags: ["Herbrand structure", "Herbrand universe", "Herbrand's theorem", "least model", "Horn clause", "Datalog", "fixpoint", "closed-world assumption", "unique names", "database", "recursive query"],
  load: () => import("./lesson"),
});
