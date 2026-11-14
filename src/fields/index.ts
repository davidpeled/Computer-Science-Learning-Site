import { createCatalog, type Field } from "@/kernel";
import { algorithms } from "./algorithms/field";
import { designPatterns } from "./design-patterns/field";
import { dataStructures } from "./data-structures/field";
import { softwareDesign } from "./software-design/field";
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
  // @new-field
];

/** Drafts are visible while developing and hidden in production builds. */
export const catalog = createCatalog(fields, {
  includeDrafts: import.meta.env.DEV,
});
