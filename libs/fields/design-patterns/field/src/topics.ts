import type { Topic } from "@cs/kernel";
import type { PatternCategory } from "@cs/design-patterns-shared";
import { strategy } from "@cs/lesson-strategy";
import { decorator } from "@cs/lesson-decorator";
import { factoryMethod } from "@cs/lesson-factory-method";
import { builder } from "@cs/lesson-builder";
import { chainOfResponsibility } from "@cs/lesson-chain-of-responsibility";
import { observer } from "@cs/lesson-observer";
import { pubSub } from "@cs/lesson-pub-sub";
import { visitor } from "@cs/lesson-visitor";
import { adapter } from "@cs/lesson-adapter";
import { facade } from "@cs/lesson-facade";
import { command } from "@cs/lesson-command";
import { state } from "@cs/lesson-state";
import { singleton } from "@cs/lesson-singleton";
// @new-topic-import

/**
 * Lessons readers can see. Move a topic here from `drafts` when it is ready.
 * The order is reading order within each category (strategy before decorator, observer before pub-sub, pub-sub before visitor, factory method before builder).
 */
const published: Topic<PatternCategory>[] = [strategy, state, chainOfResponsibility, command, observer, pubSub, visitor, adapter, decorator, facade, factoryMethod, builder, singleton];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic` adds new lessons here.
 */
const drafts: Topic<PatternCategory>[] = [
  // @new-topic
];

/** Every design pattern lesson, in reading order within its category. */
export const patternTopics: Topic<PatternCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
