import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("..", import.meta.url));
export const FIELDS_DIR = join(ROOT, "src", "fields");
export const PLUGIN_DIR = join(ROOT, "plugins", "cs-visualizers");
/** One skill per lesson lives here: visualize-<topic-slug>/SKILL.md. */
export const SKILLS_DIR = join(PLUGIN_DIR, "skills");
/** Used when a field's topics/_template has no skill.md of its own. */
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
 * (e.g. "  // @new-topic" with its indent), so do not reword them in topics/index.ts or fields/index.ts.
 */
export function insertAbove(file, marker, line) {
  const text = readFileSync(file, "utf8");
  const index = text.indexOf(marker);
  if (index === -1) fail(`Marker "${marker}" not found in ${file}. Register the entry by hand.`);
  const lineStart = text.lastIndexOf("\n", index) + 1;
  writeFileSync(file, text.slice(0, lineStart) + line + "\n" + text.slice(lineStart));
}

export function writeFiles(dir, files) {
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path);
    mkdirSync(join(full, ".."), { recursive: true });
    if (existsSync(full)) fail(`${full} already exists.`);
    writeFileSync(full, content.trimStart());
  }
}
