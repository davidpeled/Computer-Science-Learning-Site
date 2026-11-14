import type { Catalog } from "@cs/kernel";

/**
 * What the header menus need, derived from the registry, so a new field, category or
 * lesson shows up in navigation without touching any menu code.
 */
export interface NavLessonLink {
  title: string;
  href: string;
}

export interface NavGroup {
  slug: string;
  /** The category, e.g. "Creational". */
  title: string;
  summary: string;
  /** Jumps to the category's section on the field page. */
  href: string;
  /** Empty when the category has no published lesson yet ("Coming soon"). */
  lessons: NavLessonLink[];
}

export interface NavField {
  slug: string;
  title: string;
  tagline: string;
  hue: number;
  href: string;
  /** Only fields with at least one lesson get a dropdown; the rest are plain links. */
  hasMenu: boolean;
  groups: NavGroup[];
}

export function buildNavModel(catalog: Catalog): NavField[] {
  return catalog.fields.map((field) => {
    const fieldHref = catalog.fieldHref(field);
    return {
      slug: field.slug,
      title: field.title,
      tagline: field.tagline,
      hue: field.hue,
      href: fieldHref,
      hasMenu: catalog.hasTopics(field),
      groups: catalog.groupedTopicsOf(field).map(({ category, topics }) => ({
        slug: category.slug,
        title: category.title,
        summary: category.summary,
        href: `${fieldHref}#${category.slug}`,
        lessons: topics.map((topic) => ({ title: topic.title, href: catalog.topicHref(field, topic) })),
      })),
    };
  });
}
