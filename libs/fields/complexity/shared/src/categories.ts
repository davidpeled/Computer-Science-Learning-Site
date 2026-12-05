import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const complexityCategories = defineCategories([
  {
    slug: "foundations",
    title: "Foundations",
    summary: "How to measure an algorithm without a stopwatch: count steps, then keep only how they grow.",
  },
  {
    slug: "time",
    title: "Time complexity",
    summary: "The common classes of running time, from instant to hopeless, each with the code shape that causes it.",
  },
  {
    slug: "memory",
    title: "Memory complexity",
    summary: "How much extra memory code needs as its input grows, from a few variables to a whole table.",
  },
]);

export type ComplexityCategory = CategorySlugOf<typeof complexityCategories>;
