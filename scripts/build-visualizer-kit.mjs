#!/usr/bin/env node
/**
 * Builds the standalone visualization kit that the cs-visualizers plugin ships.
 *
 *   pnpm build:kit
 *
 * Sources live in tools/visualizer-kit/. The design tokens come straight from the
 * site (src/design-system/tokens/tokens.css), so the generated pages cannot drift
 * from the site's look. Outputs go to plugins/cs-visualizers/kit/ and are committed,
 * because plugin users install the plugin folder only. A test fails if they are stale.
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "tools", "visualizer-kit");
const OUT = join(ROOT, "plugins", "cs-visualizers", "kit");

/** The site's token file uses Tailwind's @theme; browsers need plain :root custom properties. */
export function tokensToPlainCss(css) {
  return css.replace("@theme static {", ":root {").replace(/^[ \t]*--color-\*: initial;\n/m, "");
}

/** Returns { "relative/path": "contents" } for every generated file. */
export function buildKit() {
  const read = (path) => readFileSync(join(SRC, path), "utf8");
  const tokens = tokensToPlainCss(readFileSync(join(ROOT, "src", "design-system", "tokens", "tokens.css"), "utf8"));
  const validate = read("validate.cjs");

  const css = ["/* Tokens: generated from src/design-system/tokens/tokens.css */", tokens, read("components.css")].join("\n");
  const js = `(function () {\n"use strict";\n${validate}\n${read("kit.js")}\n})();`;
  const inline = (html) => html.replace("/*KIT_CSS*/", () => css).replace("/*KIT_JS*/", () => js);

  const files = {
    "template.html": inline(read("template.src.html")),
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
