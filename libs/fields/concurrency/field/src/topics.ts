import type { Topic } from "@cs/kernel";
import type { ConcurrencyCategory } from "@cs/concurrency-shared";
import { eventLoop } from "@cs/lesson-event-loop";
import { raceConditions } from "@cs/lesson-race-conditions";
import { locks } from "@cs/lesson-locks";
import { deadlock } from "@cs/lesson-deadlock";
import { semaphores } from "@cs/lesson-semaphores";
import { producerConsumer } from "@cs/lesson-producer-consumer";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<ConcurrencyCategory>[] = [
  eventLoop,
  raceConditions,
  locks,
  deadlock,
  semaphores,
  producerConsumer,
];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic concurrency <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<ConcurrencyCategory>[] = [
  // @new-topic
];

/** Every concurrency lesson, in reading order within its category. */
export const concurrencyTopics: Topic<ConcurrencyCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
