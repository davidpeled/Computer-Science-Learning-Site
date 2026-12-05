import type { Topic } from "@cs/kernel";
import type { ComplexityCategory } from "@cs/complexity-shared";
import { bigONotation } from "@cs/lesson-big-o-notation";
import { constantTime } from "@cs/lesson-constant-time";
import { logarithmicTime } from "@cs/lesson-logarithmic-time";
import { linearTime } from "@cs/lesson-linear-time";
import { linearithmicTime } from "@cs/lesson-linearithmic-time";
import { quadraticTime } from "@cs/lesson-quadratic-time";
import { exponentialTime } from "@cs/lesson-exponential-time";
import { factorialTime } from "@cs/lesson-factorial-time";
import { constantSpace } from "@cs/lesson-constant-space";
import { logarithmicSpace } from "@cs/lesson-logarithmic-space";
import { linearSpace } from "@cs/lesson-linear-space";
import { quadraticSpace } from "@cs/lesson-quadratic-space";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<ComplexityCategory>[] = [
  bigONotation,
  constantTime,
  logarithmicTime,
  linearTime,
  linearithmicTime,
  quadraticTime,
  exponentialTime,
  factorialTime,
  constantSpace,
  logarithmicSpace,
  linearSpace,
  quadraticSpace,
];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic complexity <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<ComplexityCategory>[] = [
  // @new-topic
];

/** Every complexity lesson, in reading order within its category. */
export const complexityTopics: Topic<ComplexityCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
