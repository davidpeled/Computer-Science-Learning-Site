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
import { abstractFactory } from "@cs/lesson-abstract-factory";
import { prototype } from "@cs/lesson-prototype";
import { composite } from "@cs/lesson-composite";
import { proxy } from "@cs/lesson-proxy";
import { bridge } from "@cs/lesson-bridge";
import { flyweight } from "@cs/lesson-flyweight";
import { iterator } from "@cs/lesson-iterator";
import { templateMethod } from "@cs/lesson-template-method";
import { mediator } from "@cs/lesson-mediator";
import { memento } from "@cs/lesson-memento";
import { interpreter } from "@cs/lesson-interpreter";
// @new-topic-import

/**
 * Lessons readers can see. Move a topic here from `drafts` when it is ready.
 * The order is reading order within each category (strategy before template method, observer before mediator and pub-sub, composite before decorator and proxy, factory method before abstract factory and builder).
 */
const published: Topic<PatternCategory>[] = [
  strategy, templateMethod, state, chainOfResponsibility, command, memento, iterator, observer, mediator, pubSub, visitor, interpreter,
  adapter, bridge, composite, decorator, proxy, facade, flyweight,
  factoryMethod, abstractFactory, builder, prototype, singleton,
];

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
