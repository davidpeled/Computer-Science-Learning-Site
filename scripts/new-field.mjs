#!/usr/bin/env node
/**
 * Scaffold a new field (bounded context) and register it.
 *
 *   pnpm new:field <slug> "<Title>" <hue 0-360>
 *   pnpm new:field data-structures "Data Structures" 160
 *
 * Creates src/fields/<slug>/ with the same shape as existing fields and adds it
 * to src/fields/index.ts. Routing, navigation, search and lint boundaries pick
 * it up automatically.
 */
import { copyFileSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
import { DEFAULT_SKILL_TEMPLATE, FIELDS_DIR, ROOT, assertSlug, camel, fail, insertAbove, pascal, writeFiles } from "./lib.mjs";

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
  "categories.ts": `
import { defineCategories, type CategorySlugOf } from "@/kernel";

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
  "field.ts": `
import { defineField } from "@/kernel";
import { ${name}Categories } from "./categories";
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
  "index.ts": `
/**
 * ${title} field — public API.
 * Export this field's frames, renderers and components from here.
 */
export { ${name} } from "./field";
export { ${name}Categories, type ${Type}Category } from "./categories";
`,
  "topics/define.ts": `
import { createTopicFactory } from "@/kernel";
import type { ${Type}Category } from "../categories";

/** Kept apart from ./index.ts so topic modules never import the list that imports them. */
export const defineTopic = createTopicFactory<${Type}Category>();
`,
  "topics/index.ts": `
import type { Topic } from "@/kernel";
import type { ${Type}Category } from "../categories";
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
  "topics/_template/index.ts": `
import { defineTopic } from "../define";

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
  "topics/_template/lesson.tsx": `
import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";

/**
 * Lesson body for "__TITLE__". Once this field has its own frame type and
 * renderer (see fields/algorithms/visuals for an example), add a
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

- \`categories.ts\` — groups of lessons, in reading order
- \`field.ts\` — the manifest registered in \`src/fields/index.ts\`
- \`topics/\` — one folder per lesson, plus \`_template/\` used by \`pnpm new:topic\`
- \`domain/\` — this field's frame types and pure helpers (add as needed)
- \`visuals/\` — renderers for those frames (add as needed)
`,
});

// Each field owns the skill template for its lessons; start from the generic one and adapt it to the field.
copyFileSync(DEFAULT_SKILL_TEMPLATE, join(dir, "topics", "_template", "skill.md"));

const registry = join(FIELDS_DIR, "index.ts");
insertAbove(registry, "// @new-field-import", `import { ${name} } from "./${slug}/field";`);
insertAbove(registry, "  // @new-field", `  ${name},`);

console.log(`
  ✔ Created ${relative(ROOT, dir)}
  ✔ Registered in ${relative(ROOT, registry)}

  Next: edit categories.ts and field.ts, then add lessons with
  pnpm new:topic ${slug} basics <slug> "<Title>"
`);
