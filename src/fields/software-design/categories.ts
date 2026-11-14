import { defineCategories, type CategorySlugOf } from "@/kernel";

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
]);

export type SoftwareDesignCategory = CategorySlugOf<typeof softwareDesignCategories>;
