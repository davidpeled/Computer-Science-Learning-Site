import { defineTopic } from "@cs/logic-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const formalProofs = /* @__PURE__ */ defineTopic({
  slug: "formal-proofs",
  title: "Formal proofs",
  summary: "How a proof becomes a list of lines a program can check: three axiom schemas, one rule (modus ponens), a five-line proof of p → p, and the deduction theorem.",
  category: "propositional",
  difficulty: "core",
  minutes: 14,
  tags: ["proof theory", "propositional calculus", "Hilbert system", "axiom", "axiom schema", "modus ponens", "deduction theorem", "syntax", "semantics", "proof checker", "⊢"],
  load: () => import("./lesson"),
});
