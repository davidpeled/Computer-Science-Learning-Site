import { defineCategories, type CategorySlugOf } from "@/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const dataStructuresCategories = defineCategories([
  {
    slug: "basics",
    title: "Basics",
    summary: "The fundamental ways to hold a collection of items.",
  },
]);

export type DataStructuresCategory = CategorySlugOf<typeof dataStructuresCategories>;
