import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const typeChecking = /* @__PURE__ */ defineTopic({
  slug: "type-checking",
  title: "Type checking",
  summary: "How a compiler gives every expression a type, inserts the conversions the programmer left out, rejects what cannot be made to fit, and finds each name's declaration through nested scopes.",
  category: "translation",
  difficulty: "core",
  minutes: 11,
  tags: ["type checking", "semantic analysis", "type system", "coercion", "widening", "inttofloat", "type error", "symbol table", "scope", "static typing"],
  load: () => import("./lesson"),
});
