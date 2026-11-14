import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const softwareDesignCategories = defineCategories([
  {
    slug: "domain-driven-design",
    title: "Domain-Driven Design",
    summary: "Model the business domain in code: entities, value objects, aggregates and the boundaries between them.",
  },
  {
    slug: "frontend-architecture",
    title: "Frontend Architecture",
    summary: "Shape a client app so the UI stays consistent and easy to change: components, a design system and localization.",
  },
  {
    slug: "application-architecture",
    title: "Application Architecture",
    summary: "Wire an application so its parts stay independent: who creates what, and how pieces are swapped or tested.",
  },
]);

export type SoftwareDesignCategory = CategorySlugOf<typeof softwareDesignCategories>;
