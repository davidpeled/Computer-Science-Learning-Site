import { defineTopic } from "@cs/complexity-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const classCoNp = /* @__PURE__ */ defineTopic({
  slug: "class-co-np",
  title: "co-NP: easy to refute",
  summary: "The mirror image of NP: problems whose no answers have a short proof. Why 'there is no solution' seems so much harder to prove than 'here is one'.",
  category: "time",
  difficulty: "core",
  minutes: 10,
  tags: ["co-NP", "complement", "tautology", "UNSAT", "NP ∩ co-NP", "factoring"],
  load: () => import("./lesson"),
});
