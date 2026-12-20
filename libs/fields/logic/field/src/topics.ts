import type { Topic } from "@cs/kernel";
import type { LogicCategory } from "@cs/logic-shared";
import { propositionalLogic } from "@cs/lesson-propositional-logic";
import { truthTables } from "@cs/lesson-truth-tables";
import { normalForms } from "@cs/lesson-normal-forms";
import { dpll } from "@cs/lesson-dpll";
import { resolution } from "@cs/lesson-resolution";
import { quantifiers } from "@cs/lesson-quantifiers";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<LogicCategory>[] = [
  propositionalLogic,
  truthTables,
  normalForms,
  dpll,
  resolution,
  quantifiers,
];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic logic <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<LogicCategory>[] = [
  // @new-topic
];

/** Every logic lesson, in reading order within its category. */
export const logicTopics: Topic<LogicCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
