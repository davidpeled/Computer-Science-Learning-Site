import { defineTopic } from "@cs/formal-verification-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const dafnyTypescript = /* @__PURE__ */ defineTopic({
  slug: "dafny-typescript",
  title: "Dafny for LLM-written TypeScript",
  summary: "An AI assistant writes the code, and a verifier decides whether to believe it. Follow a bill-splitting function through two versions that pass every test and fail the proof, to one that is right for every bill.",
  category: "program-proofs",
  difficulty: "core",
  minutes: 12,
  tags: ["Dafny", "TypeScript", "LemmaScript", "LLM", "AI-generated code", "coding agent", "vericoding", "Claude Code", "Copilot", "contract", "requires", "ensures", "loop invariant", "Z3", "specification", "Hono", "money", "rounding"],
  load: () => import("./lesson"),
});
