import type { Topic } from "@cs/kernel";
import type { SoftwareDesignCategory } from "@cs/software-design-shared";
import { aggregate } from "@cs/lesson-aggregate";
import { boundedContext } from "@cs/lesson-bounded-context";
import { entity } from "@cs/lesson-entity";
import { repository } from "@cs/lesson-repository";
import { structure } from "@cs/lesson-structure";
import { valueObject } from "@cs/lesson-value-object";
import { componentization } from "@cs/lesson-componentization";
import { designSystem } from "@cs/lesson-design-system";
import { localization } from "@cs/lesson-localization";
import { dependencyInjection } from "@cs/lesson-dependency-injection";
// @new-topic-import

/** Lessons readers can see. Move a topic here from `drafts` when it is ready. */
const published: Topic<SoftwareDesignCategory>[] = [
  structure,
  entity,
  valueObject,
  aggregate,
  repository,
  boundedContext,
  componentization,
  designSystem,
  localization,
  dependencyInjection,
];

/**
 * Work in progress, in `pnpm dev` only. Production builds drop this list and the
 * lesson code behind it. `pnpm new:topic software-design <category> <slug> "<Title>"` adds lessons here.
 */
const drafts: Topic<SoftwareDesignCategory>[] = [
  // @new-topic
];

/** Every software design lesson, in reading order within its category. */
export const softwareDesignTopics: Topic<SoftwareDesignCategory>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
