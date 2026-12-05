import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const FIELDS_DIR = join(ROOT, "libs", "fields");
export const PLUGIN_DIR = join(ROOT, "plugins", "cs-visualizers");
/** One skill per lesson lives here: visualize-<topic-slug>/SKILL.md. */
export const SKILLS_DIR = join(PLUGIN_DIR, "skills");
/** Used when a field's field/template has no skill.md of its own. */
export const DEFAULT_SKILL_TEMPLATE = join(ROOT, "scripts", "templates", "concept-skill.md");

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function fail(message) {
  console.error(`\n  ✖ ${message}\n`);
  process.exit(1);
}

export function assertSlug(value, what) {
  if (!value || !SLUG.test(value)) fail(`${what} must be lowercase-kebab-case, got "${value ?? ""}".`);
}

export const camel = (slug) => slug.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());
export const pascal = (slug) => camel(slug).replace(/^./, (c) => c.toUpperCase());

export function fill(text, vars) {
  return Object.entries(vars).reduce((out, [key, value]) => out.replaceAll(`__${key}__`, value), text);
}

/** Copy a template directory, replacing __PLACEHOLDERS__ in file contents. */
export function copyTemplate(from, to, vars) {
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    const src = join(from, name);
    const dest = join(to, name);
    if (statSync(src).isDirectory()) copyTemplate(src, dest, vars);
    else writeFileSync(dest, fill(readFileSync(src, "utf8"), vars));
  }
}

/**
 * Insert `line` directly above the marker comment in a file. Markers are matched as exact text
 * (e.g. "  // @new-topic" with its indent), so do not reword them in a field's src/topics.ts or libs/fields/registry/src/index.ts.
 */
export function insertAbove(file, marker, line) {
  const text = readFileSync(file, "utf8");
  const index = text.indexOf(marker);
  if (index === -1) fail(`Marker "${marker}" not found in ${file}. Register the entry by hand.`);
  const lineStart = text.lastIndexOf("\n", index) + 1;
  writeFileSync(file, text.slice(0, lineStart) + line + "\n" + text.slice(lineStart));
}

const J = (value) => JSON.stringify(value, null, 2) + "\n";

/** Create the Nx project files (project.json + tsconfig.json) for a library at `root` (relative to the repo). */
export function writeProject(root, name, tags) {
  const depth = root.split("/").length;
  const up = "../".repeat(depth);
  mkdirSync(join(ROOT, root), { recursive: true });
  writeFileSync(
    join(ROOT, root, "project.json"),
    J({ name, $schema: `${up}node_modules/nx/schemas/project-schema.json`, sourceRoot: `${root}/src`, projectType: "library", tags, targets: { typecheck: {}, lint: {}, test: {} } }),
  );
  writeFileSync(join(ROOT, root, "tsconfig.json"), J({ extends: `${up}tsconfig.base.json`, include: ["src"] }));
}

/** Register `alias` -> `<root>/src/index.ts` in tsconfig.base.json so `import "@cs/..."` resolves everywhere. */
export function addPathAlias(alias, root) {
  const file = join(ROOT, "tsconfig.base.json");
  const config = JSON.parse(readFileSync(file, "utf8"));
  config.compilerOptions.paths[alias] = [`${root}/src/index.ts`];
  writeFileSync(file, J(config));
}

export function writeFiles(dir, files) {
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, ".."), { recursive: true });
    if (existsSync(full)) fail(`${full} already exists.`);
    writeFileSync(full, content.trimStart());
  }
}

/** Where a lesson's e2e project lives: libs/fields/<field>/e2e/<slug>, next to the field's lessons/ (relative to the repo). */
export const lessonE2eRoot = (field, slug) => `libs/fields/${field}/e2e/${slug}`;

const quote = (text) => JSON.stringify(text);

/** The spec file of a lesson's e2e project: the shared suite, filled with what the lesson page shows. */
export function lessonSpecSource({ field, slug, title, sections, players }) {
  const list = (items) => (items.length ? `[\n${items.map((item) => `    ${item},`).join("\n")}\n  ]` : "[]");
  return `import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-${slug}-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: ${quote(field)},
  slug: ${quote(slug)},
  title: ${quote(title)},
  sections: ${list(sections.map(quote))},
  players: ${list(players.map((player) => `{ label: ${quote(player.label)}${player.steps === undefined ? "" : `, steps: ${player.steps}`} }`))},
});
`;
}

/**
 * What a lesson's lesson.tsx shows, read from its source: the section titles (`<LessonSection … title="…">`) and
 * the players' labels (`<…Visualizer label="…">`). Good enough for a fresh lesson from a template; edit the spec as the lesson grows.
 */
export function readLessonOutline(lessonSource) {
  const sections = [...lessonSource.matchAll(/<LessonSection\b[^>]*?\btitle="([^"]+)"/g)].map((match) => match[1]);
  const players = [...lessonSource.matchAll(/<\w*Visualizer\b[^>]*?\blabel="([^"]+)"/g)].map((match) => ({ label: match[1] }));
  return { sections, players };
}

/**
 * Create a lesson's e2e Nx project (lesson-<slug>-e2e). Its only dependency is its lesson, so
 * `nx affected -t e2e` runs it when that lesson (or what the lesson builds on) changes, and not for other lessons.
 */
export function writeLessonE2e(spec) {
  const { field, slug } = spec;
  const root = lessonE2eRoot(field, slug);
  const up = "../".repeat(root.split("/").length);
  mkdirSync(join(ROOT, root, "src"), { recursive: true });
  writeFileSync(
    join(ROOT, root, "project.json"),
    J({
      name: `lesson-${slug}-e2e`,
      $schema: `${up}node_modules/nx/schemas/project-schema.json`,
      sourceRoot: `${root}/src`,
      projectType: "application",
      tags: ["type:e2e"],
      implicitDependencies: [`lesson-${slug}`],
      targets: { typecheck: {}, lint: {}, e2e: {} },
    }),
  );
  writeFileSync(
    join(ROOT, root, "tsconfig.json"),
    J({ extends: `${up}tsconfig.base.json`, compilerOptions: { lib: ["ES2023", "DOM"], types: ["node"], noEmit: true }, include: ["playwright.config.ts", "src/**/*.ts"] }),
  );
  writeFileSync(
    join(ROOT, root, "playwright.config.ts"),
    `import { lessonConfig } from "@cs/e2e-kit";\n\nexport default lessonConfig(import.meta.url);\n`,
  );
  writeFileSync(join(ROOT, root, "src", "lesson.spec.ts"), lessonSpecSource(spec));
  return root;
}
