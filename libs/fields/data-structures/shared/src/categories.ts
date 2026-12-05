import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const dataStructuresCategories = defineCategories([
  {
    slug: "basics",
    title: "Basics",
    summary: "The fundamental ways to hold a collection of items.",
  },
  {
    slug: "trees",
    title: "Trees",
    summary: "Data arranged as a hierarchy: one root that branches into smaller and smaller parts.",
  },
  {
    slug: "graphs",
    title: "Graphs",
    summary: "Things connected to each other with no top and no bottom: friends, roads, links, dependencies.",
  },
]);

export type DataStructuresCategory = CategorySlugOf<typeof dataStructuresCategories>;
