import { createCatalog, type Field } from "@cs/kernel";
import { algorithms } from "@cs/algorithms";
import { designPatterns } from "@cs/design-patterns";
import { dataStructures } from "@cs/data-structures";
import { softwareDesign } from "@cs/software-design";
import { complexity } from "@cs/complexity";
import { automata } from "@cs/automata";
import { logic } from "@cs/logic";
import { compilation } from "@cs/compilation";
import { formalVerification } from "@cs/formal-verification";
import { concurrency } from "@cs/concurrency";
// @new-field-import

/**
 * THE registry. A field exists on the site if and only if it is listed here.
 * Order is the order fields appear in navigation and on the home page.
 *
 * Add a field with:  pnpm new:field <slug> "<Title>" <hue 0-360>
 */
export const fields: readonly Field[] = [
  algorithms,
  designPatterns,
  dataStructures,
  softwareDesign,
  complexity,
  automata,
  logic,
  compilation,
  formalVerification,
  concurrency,
  // @new-field
];

/** Drafts are visible while developing and hidden in production builds. */
export const catalog = createCatalog(fields, {
  includeDrafts: import.meta.env.DEV,
});
