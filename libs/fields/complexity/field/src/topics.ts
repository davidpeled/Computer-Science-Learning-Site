import type { Topic } from "@cs/kernel";
import type { ComplexityCategory } from "@cs/complexity-shared";
import { bigONotation } from "@cs/lesson-big-o-notation";
import { complexityClasses } from "@cs/lesson-complexity-classes";
import { classP } from "@cs/lesson-class-p";
import { classNp } from "@cs/lesson-class-np";
import { classCoNp } from "@cs/lesson-class-co-np";
import { npComplete } from "@cs/lesson-np-complete";
import { npHard } from "@cs/lesson-np-hard";
import { classExptime } from "@cs/lesson-class-exptime";
import { classL } from "@cs/lesson-class-l";
import { classNl } from "@cs/lesson-class-nl";
import { classPspace } from "@cs/lesson-class-pspace";
import { classExpspace } from "@cs/lesson-class-expspace";
import { haltingProblem } from "@cs/lesson-halting-problem";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<ComplexityCategory>[] = [
  bigONotation,
  complexityClasses,
  classP,
  classNp,
  classCoNp,
  npComplete,
  npHard,
  classExptime,
  classL,
  classNl,
  classPspace,
  classExpspace,
  haltingProblem,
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
