#!/usr/bin/env node
/**
 * Builds the standalone visualization kit that the cs-visualizers plugin ships.
 *
 *   pnpm build:kit
 *
 * Sources live in tools/visualizer-kit/. Two things come straight from the site, so the
 * generated pages cannot drift from it: the design tokens (libs/design-system/src/tokens/tokens.css)
 * the diagram geometry (libs/visualization/src/diagram/geometry.ts) the bucket layout and the bubble geometry (libs/fields/algorithms/shared/src/visuals/), the stack and queue layout (libs/fields/data-structures/shared/src/visuals/linear-layout.ts) the tree layout (libs/visualization/src/tree/tree-layout.ts) the graph layout (libs/visualization/src/graph/graph-layout.ts) the growth chart layout (libs/fields/complexity/shared/src/visuals/growth-layout.ts), the class map layout (class-map-layout.ts next to it) the automaton layout (libs/fields/automata/shared/src/visuals/automaton-layout.ts) the truth table limits (libs/fields/logic/shared/src/visuals/truth-table-layout.ts) and the trace limits (libs/fields/compilation/shared/src/visuals/trace-layout.ts).
 * Outputs go to plugins/cs-visualizers/kit/ and are committed, because plugin users install the
 * plugin folder only. That folder is entirely generated: never hand-edit a file there. A test fails
 * if it is stale or has a stray file.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "tools", "visualizer-kit");
const OUT = join(ROOT, "plugins", "cs-visualizers", "kit");

/** The site's token file uses Tailwind's @theme; browsers need plain :root custom properties. */
export function tokensToPlainCss(css) {
  return css.replace("@theme static {", ":root {").replace(/^[ \t]*--color-\*: initial;\n/m, "");
}

/**
 * The site's diagram geometry (libs/visualization/src/diagram/geometry.ts) is the single source
 * for both renderers: strip the types and the `export` keywords and inline it into the kit.
 */
export function geometryToPlainJs(source) {
  const js = ts
    .transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2019, module: ts.ModuleKind.ESNext } })
    .outputText.replace(/^export /gm, "");
  if (/^\s*(export|import)\b/m.test(js)) throw new Error("geometry.ts must be dependency-free and use only `export function` declarations.");
  return js;
}

/** The site's pure geometry files (relative to the repo root) that the kit inlines. They share one scope in the page, so their top-level names must be unique. */
export const GEOMETRY_FILES = [
  join("libs", "visualization", "src", "diagram", "geometry.ts"),
  join("libs", "fields", "algorithms", "shared", "src", "visuals", "bucket-layout.ts"),
  join("libs", "fields", "algorithms", "shared", "src", "visuals", "bubble-geometry.ts"),
  join("libs", "fields", "data-structures", "shared", "src", "visuals", "linear-layout.ts"),
  join("libs", "visualization", "src", "tree", "tree-layout.ts"),
  join("libs", "visualization", "src", "graph", "graph-layout.ts"),
  join("libs", "fields", "complexity", "shared", "src", "visuals", "growth-layout.ts"),
  join("libs", "fields", "complexity", "shared", "src", "visuals", "class-map-layout.ts"),
  join("libs", "fields", "automata", "shared", "src", "visuals", "automaton-layout.ts"),
  join("libs", "fields", "logic", "shared", "src", "visuals", "truth-table-layout.ts"),
  join("libs", "fields", "compilation", "shared", "src", "visuals", "trace-layout.ts"),
];

/** Returns { "relative/path": "contents" } for every generated file. */
export function buildKit() {
  const read = (path) => readFileSync(join(SRC, path), "utf8");
  const tokens = tokensToPlainCss(readFileSync(join(ROOT, "libs", "design-system", "src", "tokens", "tokens.css"), "utf8"));
  const validate = read("validate.cjs");
  const geometry = GEOMETRY_FILES
    .map((file) => geometryToPlainJs(readFileSync(join(ROOT, file), "utf8")))
    .join("\n");

  const css = ["/* Tokens: generated from libs/design-system/src/tokens/tokens.css */", tokens, read("components.css")].join("\n");
  const js = `(function () {\n"use strict";\n${validate}\n${geometry}\n${read("kit.js")}\n})();`;
  const inline = (html) => html.replace("/*KIT_CSS*/", () => css).replace("/*KIT_JS*/", () => js);

  const files = {
    "template.html": inline(read("template.src.html")),
    "recap-template.html": inline(read("recap.src.html")),
    "GUIDE.md": read("GUIDE.md"),
    "validate-scenario.cjs": read("validate-cli.cjs").replace("/*VALIDATE*/", () => validate),
  };
  for (const name of readdirSync(join(SRC, "examples")).filter((n) => n.endsWith(".src.html"))) {
    files[`examples/${name.replace(".src.html", ".html")}`] = inline(read(`examples/${name}`));
  }
  return files;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [path, content] of Object.entries(buildKit())) {
    const full = join(OUT, path);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content);
    console.log(`  ✔ plugins/cs-visualizers/kit/${path}`);
  }
}

export { OUT as KIT_DIR };
