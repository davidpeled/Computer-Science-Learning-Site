#!/usr/bin/env node
/**
 * Scaffold a new lesson from the field's own template.
 *
 *   pnpm new:topic <field> <category> <slug> "<Title>"
 *   pnpm new:topic algorithms sorting bubble-sort "Bubble sort"
 *
 * Copies src/fields/<field>/topics/_template → topics/<slug>, fills in the
 * placeholders, and registers the topic in topics/index.ts. The topic starts as
 * a draft: visible in `pnpm dev`, hidden in production until you publish it.
 */
import { existsSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { FIELDS_DIR, ROOT, assertSlug, camel, copyTemplate, fail, insertAbove, pascal } from "./lib.mjs";

const [field, category, slug, title] = process.argv.slice(2);
if (!title) fail('Usage: pnpm new:topic <field> <category> <slug> "<Title>"');

assertSlug(field, "Field");
assertSlug(category, "Category");
assertSlug(slug, "Topic slug");

const fieldDir = join(FIELDS_DIR, field);
if (!existsSync(fieldDir)) fail(`No field "${field}" in src/fields.`);

// Reads categories.ts as text and looks for `slug: "<category>"` entries, so keep categories as plain object literals.
const categoriesFile = readFileSync(join(fieldDir, "categories.ts"), "utf8");
if (!categoriesFile.includes(`slug: "${category}"`)) {
  const known = [...categoriesFile.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]);
  fail(`Field "${field}" has no category "${category}". Known: ${known.join(", ")}.`);
}

const topicsDir = join(fieldDir, "topics");
const template = join(topicsDir, "_template");
const target = join(topicsDir, slug);
if (!existsSync(template)) fail(`Field "${field}" has no topics/_template to copy from.`);
if (existsSync(target)) fail(`Topic "${slug}" already exists in ${field}.`);

const name = camel(slug);
copyTemplate(template, target, { SLUG: slug, TITLE: title, CATEGORY: category, CAMEL: name, PASCAL: pascal(slug) });

const index = join(topicsDir, "index.ts");
insertAbove(index, "// @new-topic-import", `import { ${name} } from "./${slug}";`);
insertAbove(index, "  // @new-topic", `  ${name},`);

console.log(`
  ✔ Created ${relative(ROOT, target)}
  ✔ Registered in ${relative(ROOT, index)} (in the drafts list)

  Next: fill in the TODOs, then move the topic from "drafts" to "published" in that file.
  Preview: pnpm dev → http://localhost:5173/${field}/${slug}
`);
