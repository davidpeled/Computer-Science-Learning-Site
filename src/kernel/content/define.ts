import type { Category, Field, Slug, Topic } from "./types";

/**
 * Identity helpers that give authors full type inference and autocomplete.
 * Category slugs flow from `defineCategories` into `defineTopic`, so a topic
 * cannot point at a category that does not exist.
 */

export function defineCategories<const TSlug extends Slug>(
  categories: readonly Category<TSlug>[],
): readonly Category<TSlug>[] {
  return categories;
}

export type CategorySlugOf<T extends readonly Category[]> = T[number]["slug"];

/** Returns a `defineTopic` bound to one field's categories. */
export function createTopicFactory<TCategory extends Slug>() {
  return function defineTopic(topic: Topic<TCategory>): Topic<TCategory> {
    return topic;
  };
}

export function defineField<TCategory extends Slug>(field: Field<TCategory>): Field<TCategory> {
  return field;
}
