import { defineTopic } from "@cs/compilation-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const codeGeneration = /* @__PURE__ */ defineTopic({
  slug: "code-generation",
  title: "Code generation",
  summary: "How a code generator turns a basic block into machine instructions, keeping register and address descriptors so it loads each value once and stores only what is still needed.",
  category: "back-end",
  difficulty: "advanced",
  minutes: 12,
  tags: ["code generation", "register allocation", "getReg", "register descriptor", "address descriptor", "spill", "instruction selection", "machine code", "basic block"],
  load: () => import("./lesson"),
});
