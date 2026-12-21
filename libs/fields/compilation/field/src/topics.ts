import type { Topic } from "@cs/kernel";
import type { CompilationCategory } from "@cs/compilation-shared";
import { compilerPhases } from "@cs/lesson-compiler-phases";
import { lexicalAnalysis } from "@cs/lesson-lexical-analysis";
import { firstAndFollow } from "@cs/lesson-first-and-follow";
import { ll1Parsing } from "@cs/lesson-ll1-parsing";
import { lrParsing } from "@cs/lesson-lr-parsing";
import { syntaxDirectedTranslation } from "@cs/lesson-syntax-directed-translation";
import { typeChecking } from "@cs/lesson-type-checking";
import { threeAddressCode } from "@cs/lesson-three-address-code";
import { activationRecords } from "@cs/lesson-activation-records";
import { basicBlocks } from "@cs/lesson-basic-blocks";
import { codeGeneration } from "@cs/lesson-code-generation";
import { dataFlowAnalysis } from "@cs/lesson-data-flow-analysis";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<CompilationCategory>[] = [
  compilerPhases,
  lexicalAnalysis,
  firstAndFollow,
  ll1Parsing,
  lrParsing,
  syntaxDirectedTranslation,
  typeChecking,
  threeAddressCode,
  activationRecords,
  basicBlocks,
  codeGeneration,
  dataFlowAnalysis,
];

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
