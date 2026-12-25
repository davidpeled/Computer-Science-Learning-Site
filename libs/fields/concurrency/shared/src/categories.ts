import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const concurrencyCategories = defineCategories([
  {
    slug: "taking-turns",
    title: "Taking turns",
    summary: "How one thread does many things at once with the event loop, and the bugs that appear when somebody else gets a turn in the middle of your code.",
  },
  {
    slug: "locks",
    title: "Keeping others out",
    summary: "Letting one in at a time, how much a lock should cover, and what happens when two tasks wait for each other forever.",
  },
  {
    slug: "limits-and-queues",
    title: "Limits and queues",
    summary: "Running a few jobs at a time instead of all of them, and passing work between a fast side and a slow one without running out of memory.",
  },
]);

export type ConcurrencyCategory = CategorySlugOf<typeof concurrencyCategories>;
