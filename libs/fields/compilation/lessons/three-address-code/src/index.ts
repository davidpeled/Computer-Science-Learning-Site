import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const threeAddressCode = /* @__PURE__ */ defineTopic({
  slug: "three-address-code",
  title: "Three-address code",
  summary: "How a compiler flattens a syntax tree into simple instructions with at most one operator each, stores them as quadruples, and translates && and || into jumps in one pass with backpatching.",
  category: "translation",
  difficulty: "core",
  minutes: 13,
  tags: ["three-address code", "intermediate representation", "ir", "temporaries", "quadruples", "triples", "backpatching", "short-circuit evaluation", "jumps", "control flow"],
  load: () => import("./lesson"),
});
