import type { Topic } from "@/kernel";
import type { SoftwareDesignCategory } from "../categories";
import { aggregate } from "./aggregate";
import { boundedContext } from "./bounded-context";
import { entity } from "./entity";
import { repository } from "./repository";
import { structure } from "./structure";
import { valueObject } from "./value-object";
import { componentization } from "./componentization";
import { designSystem } from "./design-system";
import { localization } from "./localization";
import { dependencyInjection } from "./dependency-injection";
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
