/**
 * The shared language of the site. Every field (Algorithms, Design Patterns, …)
 * speaks it, so routing, navigation and search work for any field without changes.
 *
 * This module is framework-light: no JSX, no styling, no field-specific concepts.
 */
import type { ComponentType } from "react";

export type Slug = string;

export const DIFFICULTIES = ["intro", "core", "deep"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export type TopicStatus = "published" | "draft";

/** A group of topics inside a field, e.g. "Sorting" in Algorithms. */
export interface Category<TSlug extends Slug = Slug> {
  slug: TSlug;
  title: string;
  /** One sentence, shown on the field page. */
  summary: string;
}

/** What a topic's lazily loaded module must export. */
export interface LessonModule {
  default: ComponentType;
}

/**
 * A single teachable idea, e.g. "Binary search" or "Observer".
 * Metadata is eager (cheap, used for nav/search); the lesson itself is lazy.
 */
export interface Topic<TCategory extends Slug = Slug> {
  slug: Slug;
  title: string;
  /** One sentence in plain language: what the reader will understand. */
  summary: string;
  category: TCategory;
  difficulty: Difficulty;
  /** Rough reading + playing time in minutes. */
  minutes: number;
  tags?: readonly string[];
  /** Drafts render in development only. */
  status?: TopicStatus;
  /** Lazy import of the lesson module. */
  load: () => Promise<LessonModule>;
}

/** A bounded context of the site, e.g. Algorithms. */
export interface Field<TCategory extends Slug = Slug> {
  slug: Slug;
  title: string;
  /** Short line under the title. */
  tagline: string;
  /** A paragraph for the field landing page. */
  description: string;
  /**
   * OKLCH hue (0–360) for this field's accent. The whole accent family
   * (soft, strong, focus) is derived from it by the design tokens.
   */
  hue: number;
  categories: readonly Category<TCategory>[];
  topics: readonly Topic<TCategory>[];
}

/** Serializable projection of a topic, safe to send to client components. */
export interface TopicSummary {
  field: Slug;
  slug: Slug;
  title: string;
  summary: string;
  category: Slug;
  difficulty: Difficulty;
  minutes: number;
  tags: readonly string[];
  href: string;
}
