import type { Topic } from "@cs/kernel";
import type { FormalVerificationCategory } from "@cs/formal-verification-shared";
import { interleavings } from "@cs/lesson-interleavings";
import { transitionSystems } from "@cs/lesson-transition-systems";
import { safetyAndLiveness } from "@cs/lesson-safety-and-liveness";
import { programSemantics } from "@cs/lesson-program-semantics";
import { hoareLogic } from "@cs/lesson-hoare-logic";
import { weakestPreconditions } from "@cs/lesson-weakest-preconditions";
import { smtSolving } from "@cs/lesson-smt-solving";
import { temporalLogic } from "@cs/lesson-temporal-logic";
import { buchiAutomata } from "@cs/lesson-buchi-automata";
import { binaryDecisionDiagrams } from "@cs/lesson-binary-decision-diagrams";
import { dafnyTypescript } from "@cs/lesson-dafny-typescript";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<FormalVerificationCategory>[] = [
  interleavings,
  transitionSystems,
  safetyAndLiveness,
  programSemantics,
  hoareLogic,
  weakestPreconditions,
  smtSolving,
  dafnyTypescript,
  temporalLogic,
  buchiAutomata,
  binaryDecisionDiagrams,
];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic formal-verification <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<FormalVerificationCategory>[] = [
  // @new-topic
];

/** Every formal verification lesson, in reading order within its category. */
export const formalVerificationTopics: Topic<FormalVerificationCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
