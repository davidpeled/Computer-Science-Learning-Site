#!/usr/bin/env node
/**
 * Scaffold a new field (bounded context) and register it.
 *
 *   pnpm new:field <slug> "<Title>" <hue 0-360>
 *   pnpm new:field data-structures "Data Structures" 160
 *
 * Creates two Nx projects, libs/fields/<slug>/shared (<slug>-shared: categories, frames, renderers
 * the lessons use) and libs/fields/<slug>/field (<slug>: the manifest and the topic list), plus the
 * lesson template, and registers the field in libs/fields/registry. Routing, navigation, search
 * and lint boundaries (project tags) pick it up automatically. Lessons are added with `pnpm new:topic`.
 */
import { copyFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { DEFAULT_SKILL_TEMPLATE, FIELDS_DIR, ROOT, addPathAlias, assertSlug, camel, fail, insertAbove, pascal, writeFiles, writeProject } from "./lib.mjs";

const [slug, title, hueArg] = process.argv.slice(2);
if (!title || hueArg === undefined) fail('Usage: pnpm new:field <slug> "<Title>" <hue 0-360>');
assertSlug(slug, "Field slug");
const hue = Number(hueArg);
if (!Number.isFinite(hue) || hue < 0 || hue > 360) fail(`Hue must be 0–360, got "${hueArg}".`);

const dir = join(FIELDS_DIR, slug);
if (existsSync(dir)) fail(`Field "${slug}" already exists.`);

const name = camel(slug);
const Type = pascal(slug);

writeFiles(dir, {
  "shared/src/categories.ts": `
import { defineCategories, type CategorySlugOf } from "@cs/kernel";

/** Order here is reading order on the field page and in prev/next navigation. */
export const ${name}Categories = defineCategories([
  {
    slug: "basics",
    title: "Basics",
    summary: "TODO: one sentence describing this group of lessons.",
  },
]);

export type ${Type}Category = CategorySlugOf<typeof ${name}Categories>;
`,
  "field/src/field.ts": `
import { defineField } from "@cs/kernel";
import { ${name}Categories } from "@cs/${slug}-shared";
import { ${name}Topics } from "./topics";

export const ${name} = defineField({
  slug: "${slug}",
  title: "${title}",
  tagline: "TODO: a short line under the title.",
  description: "TODO: a paragraph introducing the field in plain language.",
  hue: ${hue},
  categories: ${name}Categories,
  topics: ${name}Topics,
});
`,
  "shared/src/index.ts": `
/**
 * ${title} — shared code of the field: what its lessons import (@cs/${slug}-shared).
 * Export this field's frames, renderers and components from here.
 */
export { ${name}Categories, type ${Type}Category } from "./categories";
export { defineTopic } from "./define";
`,
  "field/src/index.ts": `
export { ${name} } from "./field";
`,
  "shared/src/define.ts": `
import { createTopicFactory } from "@cs/kernel";
import type { ${Type}Category } from "./categories";

/** Kept apart from ./index.ts so topic modules never import the list that imports them. */
export const defineTopic = createTopicFactory<${Type}Category>();
`,
  "field/src/topics.ts": `
import type { Topic } from "@cs/kernel";
import type { ${Type}Category } from "@cs/${slug}-shared";
// @new-topic-import

/** Lessons readers can see. Move a topic here from \`drafts\` when it is ready. */
const published: Topic<${Type}Category>[] = [];

/**
 * Work in progress, in \`pnpm dev\` only. Production builds drop this list and the
 * lesson code behind it. \`pnpm new:topic ${slug} <category> <slug> "<Title>"\` adds lessons here.
 */
const drafts: Topic<${Type}Category>[] = [
  // @new-topic
];

/** Every ${title.toLowerCase()} lesson, in reading order within its category. */
export const ${name}Topics: Topic<${Type}Category>[] = import.meta.env.DEV
  ? [...published, ...drafts.map((topic) => ({ ...topic, status: "draft" as const }))]
  : published;
`,
  "field/template/index.ts": `
import { defineTopic } from "@cs/${slug}-shared";

// Pure annotation: lets production builds drop a topic that is still in drafts.
export const __CAMEL__ = /* @__PURE__ */ defineTopic({
  slug: "__SLUG__",
  title: "__TITLE__",
  summary: "TODO: one plain sentence — what will the reader understand after this lesson?",
  category: "__CATEGORY__",
  difficulty: "intro",
  minutes: 8,
  tags: [],
  load: () => import("./lesson"),
});
`,
  "field/template/lesson.tsx": `
import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";

/**
 * Lesson body for "__TITLE__". Once this field has its own frame type and
 * renderer (see libs/fields/algorithms/shared/src/visuals for an example), add a
 * "Watch it work" section with a VisualizerRoot here and in this template.
 */
export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>TODO: explain the intuition with an everyday analogy.</p>
        </Prose>
        <KeyIdea className="mt-6">TODO: the one sentence the reader should remember.</KeyIdea>
      </LessonSection>

      <LessonSection id="details" step={2} title="How it works">
        <Prose>
          <p>TODO</p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          TODO
        </Callout>
      </LessonSection>
    </>
  );
}
`,
  "README.md": `
# ${title}

A field (bounded context) of the site. See \`docs/ARCHITECTURE.md\` for the rules.

- \`shared/\` (\`@cs/${slug}-shared\`): categories, frame types and renderers its lessons use (add \`domain/\`, \`visuals/\`, \`components/\` as needed)
- \`field/\` (\`@cs/${slug}\`): the manifest and the topic list, registered in \`libs/fields/registry\`. \`field/template/\` is what \`pnpm new:topic\` copies
- \`lessons/<slug>/\` (\`@cs/lesson-<slug>\`): one Nx project per lesson, created by \`pnpm new:topic\`
`,
});

// Each field owns the skill template for its lessons; start from the generic one and adapt it to the field.
copyFileSync(DEFAULT_SKILL_TEMPLATE, join(dir, "field", "template", "skill.md"));

writeProject(relative(ROOT, join(dir, "shared")), `${slug}-shared`, ["type:field-shared", `field:${slug}`]);
writeProject(relative(ROOT, join(dir, "field")), slug, ["type:field", `field:${slug}`]);
addPathAlias(`@cs/${slug}-shared`, relative(ROOT, join(dir, "shared")));
addPathAlias(`@cs/${slug}`, relative(ROOT, join(dir, "field")));

const registry = join(FIELDS_DIR, "registry", "src", "index.ts");
insertAbove(registry, "// @new-field-import", `import { ${name} } from "@cs/${slug}";`);
insertAbove(registry, "  // @new-field", `  ${name},`);

console.log(`
  ✔ Created ${relative(ROOT, dir)}
  ✔ Registered in ${relative(ROOT, registry)}

  Next: edit shared/src/categories.ts and field/src/field.ts, then add lessons with
  pnpm new:topic ${slug} basics <slug> "<Title>"
`);
