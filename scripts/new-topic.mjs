#!/usr/bin/env node
/**
 * Scaffold a new lesson from the field's own template.
 *
 *   pnpm new:topic <field> <category> <slug> "<Title>"
 *   pnpm new:topic algorithms sorting bubble-sort "Bubble sort"
 *
 * Creates the lesson as its own Nx project (libs/fields/<field>/lessons/<slug>) from the field's
 * field/template, fills in the placeholders, adds its @cs/lesson-<slug> alias to tsconfig.base.json
 * and registers the topic in the field's src/topics.ts. The topic starts as a draft: visible in
 * `pnpm dev`, hidden in production until you publish it.
 *
 * It also creates the lesson's visualizer skill in plugins/cs-visualizers/skills/ from the
 * template's skill.md. Every lesson ships one (see docs/VISUALIZER-SKILLS.md); a test enforces it.
 *
 * And it creates the lesson's e2e project, lesson-<slug>-e2e in libs/fields/<field>/e2e/<slug>, whose spec
 * lists the sections and players read from the new lesson.tsx. Keep that list in step as you write the lesson.
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import {
  DEFAULT_SKILL_TEMPLATE,
  FIELDS_DIR,
  ROOT,
  SKILLS_DIR,
  addPathAlias,
  writeLessonE2e,
  writeProject,
  assertSlug,
  camel,
  copyTemplate,
  fail,
  fill,
  insertAbove,
  readLessonOutline,
  pascal,
} from "./lib.mjs";

const [field, category, slug, title] = process.argv.slice(2);
if (!title) fail('Usage: pnpm new:topic <field> <category> <slug> "<Title>"');

assertSlug(field, "Field");
assertSlug(category, "Category");
assertSlug(slug, "Topic slug");

const fieldDir = join(FIELDS_DIR, field);
if (!existsSync(join(fieldDir, "shared"))) fail(`No field "${field}" in libs/fields.`);

// Reads categories.ts as text and looks for `slug: "<category>"` entries, so keep categories as plain object literals.
const categoriesFile = readFileSync(join(fieldDir, "shared", "src", "categories.ts"), "utf8");
if (!categoriesFile.includes(`slug: "${category}"`)) {
  const known = [...categoriesFile.matchAll(/slug: "([^"]+)"/g)].map((m) => m[1]);
  fail(`Field "${field}" has no category "${category}". Known: ${known.join(", ")}.`);
}

const template = join(fieldDir, "field", "template");
const lessonRoot = join(fieldDir, "lessons", slug);
const target = join(lessonRoot, "src");
if (!existsSync(template)) fail(`Field "${field}" has no field/template to copy from.`);
if (existsSync(lessonRoot)) fail(`Topic "${slug}" already exists in ${field}.`);

// Skills are named after the topic slug, so the slug must be unique across all fields.
const skillDir = join(SKILLS_DIR, `visualize-${slug}`);
if (existsSync(skillDir)) fail(`A visualizer skill named "visualize-${slug}" already exists. Topic slugs must be unique across fields; pick another.`);

const name = camel(slug);
const fieldSource = readFileSync(join(fieldDir, "field", "src", "field.ts"), "utf8");
const vars = {
  SLUG: slug,
  TITLE: title,
  TITLE_LOWER: title.toLowerCase(),
  FIELD: field,
  FIELD_TITLE: fieldSource.match(/^\s{2}title: "([^"]+)"/m)?.[1] ?? field,
  HUE: fieldSource.match(/^\s{2}hue: (\d+)/m)?.[1] ?? "262",
  CATEGORY: category,
  CAMEL: name,
  PASCAL: pascal(slug),
};
copyTemplate(template, target, vars);
writeProject(relative(ROOT, lessonRoot), `lesson-${slug}`, ["type:lesson", `field:${field}`]);
addPathAlias(`@cs/lesson-${slug}`, relative(ROOT, lessonRoot));

// Its e2e project, lesson-<slug>-e2e: runs only when this lesson (or what it builds on) changes.
const lessonFile = join(target, "lesson.tsx");
const outline = existsSync(lessonFile) ? readLessonOutline(readFileSync(lessonFile, "utf8")) : { sections: [], players: [] };
const e2eRoot = writeLessonE2e({ field, slug, title, ...outline });

// skill.md in the template is the lesson's skill, not part of the lesson: move it to the plugin.
mkdirSync(skillDir, { recursive: true });
const skillFile = join(skillDir, "SKILL.md");
const fromTemplate = join(target, "skill.md");
if (existsSync(fromTemplate)) renameSync(fromTemplate, skillFile);
else writeFileSync(skillFile, fill(readFileSync(DEFAULT_SKILL_TEMPLATE, "utf8"), vars));

const index = join(fieldDir, "field", "src", "topics.ts");
insertAbove(index, "// @new-topic-import", `import { ${name} } from "@cs/lesson-${slug}";`);
insertAbove(index, "  // @new-topic", `  ${name},`);

console.log(`
  ✔ Created the Nx project lesson-${slug} in ${relative(ROOT, lessonRoot)}
  ✔ Registered in ${relative(ROOT, index)} (in the drafts list)
  ✔ Created the visualizer skill ${relative(ROOT, skillFile)}
  ✔ Created the e2e project lesson-${slug}-e2e in ${e2eRoot} (runs once the topic is published)

  Next: fill in the TODOs in the lesson and in the skill, keep the e2e spec's sections and players in step, then move the topic from "drafts" to
  "published" in that file. A published lesson with TODOs left in its skill fails "pnpm check".
  Preview: pnpm dev → http://localhost:5173/${field}/${slug}
`);
