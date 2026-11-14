import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** The classic three families. Order here is reading order. */
export const patternCategories = defineCategories([
  {
    slug: "creational",
    title: "Creational",
    summary: "Ways to create objects without hard-wiring exactly which class gets built.",
  },
  {
    slug: "structural",
    title: "Structural",
    summary: "Ways to fit objects together so larger structures stay flexible.",
  },
  {
    slug: "behavioral",
    title: "Behavioral",
    summary: "Ways for objects to share work and talk to each other without tangling.",
  },
]);

export type PatternCategory = CategorySlugOf<typeof patternCategories>;
