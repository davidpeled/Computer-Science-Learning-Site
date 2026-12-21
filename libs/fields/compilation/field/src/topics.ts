import type { Topic } from "@cs/kernel";
import type { CompilationCategory } from "@cs/compilation-shared";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<CompilationCategory>[] = [];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic compilation <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<CompilationCategory>[] = [
  // @new-topic
];

/** Every compilation lesson, in reading order within its category. */
export const compilationTopics: Topic<CompilationCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
