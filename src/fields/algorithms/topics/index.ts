import type { Topic } from "@/kernel";
import type { AlgorithmCategory } from "../categories";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<AlgorithmCategory>[] = [];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic` adds new lessons here.
 */
const drafts: Topic<AlgorithmCategory>[] = [
  // @new-topic
];

/** Every algorithm lesson, in reading order within its category. */
export const algorithmTopics: Topic<AlgorithmCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
