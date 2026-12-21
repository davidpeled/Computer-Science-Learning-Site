import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/**
 * Order here is reading order on the field page and in prev/next navigation. It follows the Open University of
 * Israel's course 20364, Compilation, which reads Aho, Lam, Sethi and Ullman's "Compilers: Principles, Techniques,
 * and Tools" in order: the phases of a compiler, lexical analysis, syntax analysis (top-down and bottom-up), then
 * syntax-directed translation, type checking and intermediate code, then run-time environments, code generation
 * and machine-independent optimization.
 */
export const compilationCategories = defineCategories([
  {
    slug: "front-end",
    title: "Lexing and parsing",
    summary: "How a compiler reads a program: the phases it passes through, splitting text into tokens, and parsing those tokens top-down and bottom-up.",
  },
  {
    slug: "translation",
    title: "Translation and meaning",
    summary: "Attaching meaning to the parse: attributes computed over the tree, type checking, and translation into three-address code.",
  },
  {
    slug: "back-end",
    title: "Run time and code generation",
    summary: "What the program needs while it runs, then turning intermediate code into machine instructions and improving it with data-flow analysis.",
  },
]);

export type CompilationCategory = CategorySlugOf<typeof compilationCategories>;
