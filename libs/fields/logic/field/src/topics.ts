import type { Topic } from "@cs/kernel";
import type { LogicCategory } from "@cs/logic-shared";
import { propositionalLogic } from "@cs/lesson-propositional-logic";
import { truthTables } from "@cs/lesson-truth-tables";
import { normalForms } from "@cs/lesson-normal-forms";
import { quantifiers } from "@cs/lesson-quantifiers";
import { formalProofs } from "@cs/lesson-formal-proofs";
import { soundnessAndCompleteness } from "@cs/lesson-soundness-and-completeness";
import { compactness } from "@cs/lesson-compactness";
import { predicateProofs } from "@cs/lesson-predicate-proofs";
import { modelsAndTheories } from "@cs/lesson-models-and-theories";
import { herbrandStructures } from "@cs/lesson-herbrand-structures";
import { incompleteness } from "@cs/lesson-incompleteness";
import { secondOrderLogic } from "@cs/lesson-second-order-logic";
import { definability } from "@cs/lesson-definability";
import { satSolving } from "@cs/lesson-sat-solving";
import { proofByInduction } from "@cs/lesson-proof-by-induction";
// @new-topic-import

/**
 * Lessons readers can see, in reading order: the propositional language and calculus, the predicate language and
 * calculus, model theory, Herbrand structures, Gödel's incompleteness theorem, many-sorted and second-order logic,
 * and definability. SAT solving and proof by induction sit where the lessons around them need them. Move a topic
 * here from `drafts` when it is ready.
 */
const published: Topic<LogicCategory>[] = [
  propositionalLogic,
  truthTables,
  normalForms,
  satSolving,
  proofByInduction,
  formalProofs,
  soundnessAndCompleteness,
  compactness,
  quantifiers,
  predicateProofs,
  modelsAndTheories,
  herbrandStructures,
  incompleteness,
  secondOrderLogic,
  definability,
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
