import type { Category, Field, Slug, Topic, TopicSummary } from "./types";

export interface CatalogOptions {
  /** Include topics with status "draft". Defaults to false. */
  includeDrafts?: boolean;
}

export interface CategoryWithTopics {
  category: Category;
  topics: readonly Topic[];
}

export interface Catalog {
  fields: readonly Field[];
  getField(slug: Slug): Field | undefined;
  getTopic(fieldSlug: Slug, topicSlug: Slug): Topic | undefined;
  /** Visible topics of a field in authoring order. */
  topicsOf(field: Field): readonly Topic[];
  /** Does the field have at least one visible topic? Fields without one show "Coming soon". */
  hasTopics(field: Field): boolean;
  /** Visible topics grouped under their categories, in category order. */
  groupedTopicsOf(field: Field): readonly CategoryWithTopics[];
  /** Previous / next topic in reading order inside a field. */
  neighbors(field: Field, topicSlug: Slug): { prev?: Topic; next?: Topic };
  topicHref(field: Field | Slug, topic: Topic | Slug): string;
  fieldHref(field: Field | Slug): string;
  /** Serializable list for search and client navigation. */
  summaries(): TopicSummary[];
  /** Every (field, topic) pair to prerender. */
  staticTopicParams(): { field: Slug; topic: Slug }[];
}

export class CatalogError extends Error {
  override name = "CatalogError";
}

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Validates the content model and fails loudly at build time, so a broken
 * field or topic is caught before it can produce a broken page.
 */
export function validateFields(fields: readonly Field[]): void {
  const fieldSlugs = new Set<Slug>();

  for (const field of fields) {
    assertSlug(field.slug, `field "${field.title}"`);
    if (fieldSlugs.has(field.slug)) throw new CatalogError(`Duplicate field slug "${field.slug}".`);
    fieldSlugs.add(field.slug);

    if (field.hue < 0 || field.hue > 360) {
      throw new CatalogError(`Field "${field.slug}" has hue ${field.hue}; use 0–360.`);
    }

    const categorySlugs = new Set<Slug>();
    for (const category of field.categories) {
      assertSlug(category.slug, `category in "${field.slug}"`);
      if (categorySlugs.has(category.slug)) {
        throw new CatalogError(`Duplicate category "${category.slug}" in field "${field.slug}".`);
      }
      categorySlugs.add(category.slug);
    }

    const topicSlugs = new Set<Slug>();
    for (const topic of field.topics) {
      assertSlug(topic.slug, `topic in "${field.slug}"`);
      if (topicSlugs.has(topic.slug)) {
        throw new CatalogError(`Duplicate topic "${topic.slug}" in field "${field.slug}".`);
      }
      topicSlugs.add(topic.slug);
      if (!categorySlugs.has(topic.category)) {
        throw new CatalogError(
          `Topic "${field.slug}/${topic.slug}" points at unknown category "${topic.category}".`,
        );
      }
    }
  }
}

function assertSlug(slug: string, where: string) {
  if (!SLUG_PATTERN.test(slug)) {
    throw new CatalogError(`Invalid slug "${slug}" for ${where}. Use lowercase-kebab-case.`);
  }
}

export function createCatalog(fields: readonly Field[], options: CatalogOptions = {}): Catalog {
  validateFields(fields);

  const isVisible = (topic: Topic) => options.includeDrafts || topic.status !== "draft";
  const slugOf = (x: { slug: Slug } | Slug) => (typeof x === "string" ? x : x.slug);
  const byField = new Map(fields.map((field) => [field.slug, field]));

  const catalog: Catalog = {
    fields,

    getField: (slug) => byField.get(slug),

    getTopic(fieldSlug, topicSlug) {
      const topic = byField.get(fieldSlug)?.topics.find((t) => t.slug === topicSlug);
      return topic && isVisible(topic) ? topic : undefined;
    },

    topicsOf: (field) => field.topics.filter(isVisible),

    hasTopics: (field) => field.topics.some(isVisible),

    groupedTopicsOf(field) {
      const visible = catalog.topicsOf(field);
      return field.categories.map((category) => ({
        category,
        topics: visible.filter((t) => t.category === category.slug),
      }));
    },

    neighbors(field, topicSlug) {
      // Reading order follows category order, then authoring order.
      const ordered = catalog.groupedTopicsOf(field).flatMap((group) => group.topics);
      const index = ordered.findIndex((t) => t.slug === topicSlug);
      if (index === -1) return {};
      return { prev: ordered[index - 1], next: ordered[index + 1] };
    },

    fieldHref: (field) => `/${slugOf(field)}`,
    topicHref: (field, topic) => `/${slugOf(field)}/${slugOf(topic)}`,

    summaries() {
      return fields.flatMap((field) =>
        catalog.topicsOf(field).map((topic) => ({
          field: field.slug,
          slug: topic.slug,
          title: topic.title,
          summary: topic.summary,
          category: topic.category,
          difficulty: topic.difficulty,
          minutes: topic.minutes,
          tags: topic.tags ?? [],
          href: catalog.topicHref(field, topic),
        })),
      );
    },

    staticTopicParams() {
      return fields.flatMap((field) =>
        catalog.topicsOf(field).map((topic) => ({ field: field.slug, topic: topic.slug })),
      );
    },
  };

  return catalog;
}
