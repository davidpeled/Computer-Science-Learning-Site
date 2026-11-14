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
