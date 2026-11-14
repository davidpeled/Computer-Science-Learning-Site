import { defineCategories, type CategorySlugOf } from "@/kernel";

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
]);

export type AlgorithmCategory = CategorySlugOf<typeof algorithmCategories>;
