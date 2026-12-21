import { defineField } from "@cs/kernel";
import { compilationCategories } from "@cs/compilation-shared";
import { compilationTopics } from "./topics";

export const compilation = defineField({
  slug: "compilation",
  title: "Compilation",
  tagline: "How the text of a program becomes instructions a machine can run.",
  description:
    "A compiler is a pipeline of small, well-understood programs. This section follows the Open University of Israel's course Compilation (20364) and its textbook, the Dragon Book: the phases of a compiler, lexical analysis, FIRST and FOLLOW sets, LL(1) and LR parsing, syntax-directed translation, type checking, three-address code, activation records, basic blocks, code generation and data-flow analysis. Each one runs on a real input, step by step.",
  hue: 215,
  categories: compilationCategories,
  topics: compilationTopics,
});
