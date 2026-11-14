import type { Topic } from "@/kernel";
import type { PatternCategory } from "../categories";
import { strategy } from "./strategy";
import { decorator } from "./decorator";
import { factoryMethod } from "./factory-method";
import { builder } from "./builder";
import { chainOfResponsibility } from "./chain-of-responsibility";
// @new-topic-import

/**
 * Lessons readers can see. Move a topic here from `drafts` when it is ready.
 * The order is reading order within each category (strategy before decorator, factory method before builder).
 */
const published: Topic<PatternCategory>[] = [strategy, chainOfResponsibility, decorator, factoryMethod, builder];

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
