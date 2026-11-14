import type { Catalog } from "@cs/kernel";

/** Serializable search entries, built on the server and handed to the palette. */
export interface SearchEntry {
  id: string;
  kind: "field" | "category" | "topic";
  title: string;
  /** Secondary line: tagline or summary. */
  hint: string;
  /** Group heading in the palette (the field title). */
  group: string;
  href: string;
  keywords: string[];
  hue: number;
}

export function buildSearchIndex(catalog: Catalog): SearchEntry[] {
  return catalog.fields.flatMap((field) => {
    const fieldHref = catalog.fieldHref(field);
    const fieldEntry: SearchEntry = {
      id: `field:${field.slug}`,
      kind: "field",
      title: field.title,
      hint: field.tagline,
      group: field.title,
      href: fieldHref,
      keywords: [field.slug],
      hue: field.hue,
    };
    if (!catalog.hasTopics(field)) return [fieldEntry];
    const categories = field.categories.map<SearchEntry>((category) => ({
      id: `category:${field.slug}/${category.slug}`,
      kind: "category",
      title: category.title,
      hint: category.summary,
      group: field.title,
      href: `${fieldHref}#${category.slug}`,
      keywords: [field.title],
      hue: field.hue,
    }));
    const topics = catalog.topicsOf(field).map<SearchEntry>((topic) => ({
      id: `topic:${field.slug}/${topic.slug}`,
      kind: "topic",
      title: topic.title,
      hint: topic.summary,
      group: field.title,
      href: catalog.topicHref(field, topic),
      keywords: [field.title, topic.category, ...(topic.tags ?? [])],
      hue: field.hue,
    }));
    return [fieldEntry, ...categories, ...topics];
  });
}
