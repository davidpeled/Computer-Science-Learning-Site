import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const automataCategories = defineCategories([
  {
    slug: "foundations",
    title: "Foundations",
    summary: "Alphabets, strings and languages: what a language is, and the ladder of machines that can recognize one.",
  },
  {
    slug: "regular",
    title: "Regular languages",
    summary: "Finite automata, deterministic and not, the constructions that turn one into another, and how to prove a language is not regular.",
  },
  {
    slug: "context-free",
    title: "Context-free languages",
    summary: "Grammars, derivations and parse trees, pushdown automata, CYK parsing and abstract syntax trees: languages that need a stack.",
  },
  {
    slug: "turing-machines",
    title: "Turing machines",
    summary: "A tape, a head and a few states: the machine that defines what any computer can compute.",
  },
  {
    slug: "computability",
    title: "Computability",
    summary: "Decidable and recognizable languages, reductions and Rice's theorem: what no program can ever compute, and how to prove it.",
  },
]);

export type AutomataCategory = CategorySlugOf<typeof automataCategories>;
