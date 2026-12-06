import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const complexityCategories = defineCategories([
  {
    slug: "foundations",
    title: "Foundations",
    summary: "How to measure an algorithm without a stopwatch, and how problems are sorted into classes by what they cost.",
  },
  {
    slug: "time",
    title: "Time classes",
    summary: "P, NP, co-NP, NP-complete, NP-hard and EXPTIME: which problems can be solved, or checked, in how much time.",
  },
  {
    slug: "space",
    title: "Space classes",
    summary: "L, NL, PSPACE and EXPSPACE: which problems can be solved with how much memory, and why memory goes further than time.",
  },
  {
    slug: "decidability",
    title: "Decidability",
    summary: "Problems no program can solve, with any amount of time or memory, starting with the halting problem.",
  },
]);

export type ComplexityCategory = CategorySlugOf<typeof complexityCategories>;
