import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const algorithmCategories = defineCategories([
  {
    slug: "searching",
    title: "Searching",
    summary: "Finding one thing among many, and how much faster it gets once the data has order.",
  },
  {
    slug: "sorting",
    title: "Sorting",
    summary: "Putting things in order, and the very different strategies that all reach the same result.",
  },
  {
    slug: "advanced",
    title: "Advanced algorithms",
    summary: "Strategies for harder problems: shortest routes, best choices, and when a simple rule is enough.",
  },
  {
    slug: "correctness",
    title: "Correctness",
    summary: "How to be sure an algorithm is right for every input, not only the ones you tested.",
  },
]);

export type AlgorithmCategory = CategorySlugOf<typeof algorithmCategories>;
