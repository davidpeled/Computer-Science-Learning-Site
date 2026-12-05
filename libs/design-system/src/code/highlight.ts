import { useEffect, useState } from "react";
import type { HighlighterCore } from "shiki/core";

/**
 * Client-side syntax highlighting, loaded lazily on first use so pages without
 * code never download it. Uses Shiki's JavaScript regex engine (no WASM) and
 * only the languages/themes listed here.
 *
 * Output is dual-theme HTML: each token carries --shiki-light / --shiki-dark,
 * and styles/code.css picks one per theme. Every line gets data-line="n"
 * (1-based) so visualizations can point at it.
 */

const loaders = {
  typescript: () => import("shiki/langs/typescript.mjs"),
  javascript: () => import("shiki/langs/javascript.mjs"),
  python: () => import("shiki/langs/python.mjs"),
  java: () => import("shiki/langs/java.mjs"),
  go: () => import("shiki/langs/go.mjs"),
} as const;

export type CodeLanguage = keyof typeof loaders | "pseudo";

let highlighter: Promise<HighlighterCore> | undefined;

/**
 * github-light-default's comment gray (#6e7781) is 4.46:1 on our code surface, just under WCAG AA's 4.5:1.
 * Swap in GitHub's darker muted gray, which keeps the look and passes (the e2e axe check holds us to it).
 * Keep tools/visualizer-kit/components.css (--syn-c) in step.
 */
function readableComments<T extends { tokenColors?: { settings: { foreground?: string } }[] }>(theme: T): T {
  return {
    ...theme,
    tokenColors: theme.tokenColors?.map((rule) =>
      rule.settings.foreground?.toLowerCase() === "#6e7781" ? { ...rule, settings: { ...rule.settings, foreground: "#59636e" } } : rule,
    ),
  };
}

function getHighlighter() {
  highlighter ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]);
    return createHighlighterCore({
      themes: [import("shiki/themes/github-light-default.mjs").then(({ default: theme }) => readableComments(theme)), import("shiki/themes/github-dark-default.mjs")],
      langs: [],
      engine: createJavaScriptRegexEngine(),
    });
  })();
  return highlighter;
}

const cache = new Map<string, string>();

export async function highlightCode(code: string, lang: CodeLanguage): Promise<string> {
  const key = `${lang}\u0000${code}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const shiki = await getHighlighter();
  if (lang !== "pseudo" && !shiki.getLoadedLanguages().includes(lang)) {
    await shiki.loadLanguage(loaders[lang]());
  }
  const html = shiki.codeToHtml(code.trimEnd(), {
    // Pseudocode reads best as plain text with the same line treatment.
    lang: lang === "pseudo" ? "text" : lang,
    themes: { light: "github-light-default", dark: "github-dark-default" },
    defaultColor: false,
    transformers: [
      {
        line(node, line) {
          node.properties["data-line"] = line;
        },
      },
    ],
  });
  cache.set(key, html);
  return html;
}

/** Escaped plain-text rendering with the same line structure, shown until Shiki is ready. */
export function plainCodeHtml(code: string): string {
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const lines = code
    .trimEnd()
    .split("\n")
    .map((line, i) => `<span class="line" data-line="${i + 1}">${escape(line)}</span>`)
    .join("\n");
  // tabindex: a scrollable block must be reachable by keyboard (Shiki adds the same to its output).
  return `<pre class="shiki" tabindex="0"><code>${lines}</code></pre>`;
}

/** Highlighted HTML for `code`; plain text first, colors once loaded. */
export function useHighlightedCode(code: string, lang: CodeLanguage): string {
  const [result, setResult] = useState<{ key: string; html: string } | null>(null);
  const key = `${lang}\u0000${code}`;

  useEffect(() => {
    let cancelled = false;
    highlightCode(code, lang).then(
      (html) => !cancelled && setResult({ key, html }),
      () => {}, // keep the plain fallback if highlighting fails
    );
    return () => {
      cancelled = true;
    };
  }, [code, lang, key]);

  return result?.key === key ? result.html : (cache.get(key) ?? plainCodeHtml(code));
}
