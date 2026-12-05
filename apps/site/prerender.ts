import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { createServer, type Plugin, type ResolvedConfig } from "vite";
import { site } from "./src/site/config.ts";

/**
 * Build-time prerendering of every route's <head>.
 *
 * GitHub Pages has no SPA rewrites, so without this a deep link like /algorithms/bubble-sort is served
 * by 404.html with HTTP 404, and search engines and link previews see the home page's title. After
 * `vite build`, this writes `<route>/index.html` for the home page, every field and every published
 * lesson: the same app shell, with that page's title, description, canonical URL and Open Graph tags.
 * Pages serves those with 200 (after a redirect to the trailing-slash URL). The body is still the
 * client-rendered app. It also writes sitemap.xml and robots.txt.
 *
 * The routes come from the registry itself (loaded through a throwaway Vite SSR server), so a new field
 * or lesson is picked up without touching this file. Drafts are left out, as in the app.
 */
export function prerender(): Plugin {
  let config: ResolvedConfig;
  return {
    name: "prerender-heads",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      const outDir = resolve(config.root, config.build.outDir);
      const shell = await readFile(join(outDir, "index.html"), "utf8");
      const pages = await collectPages();

      for (const page of pages) {
        const file = join(outDir, page.path, "index.html");
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, withHead(shell, page));
      }
      await writeFile(join(outDir, "sitemap.xml"), sitemap(pages));
      await writeFile(join(outDir, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
      config.logger.info(`prerendered ${pages.length} page heads, sitemap.xml and robots.txt`);
    },
  };

  async function collectPages(): Promise<Page[]> {
    const server = await createServer({
      root: config.root,
      configFile: false,
      resolve: { tsconfigPaths: true },
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: "custom",
      logLevel: "error",
    });
    try {
      const entry = resolve(config.root, "src/site/prerender-pages.ts");
      const { prerenderPages } = (await server.ssrLoadModule(entry)) as {
        prerenderPages: () => Page[];
      };
      return prerenderPages();
    } finally {
      await server.close();
    }
  }
}

/** Mirrors PrerenderPage in src/site/prerender-pages.ts (not imported: this file typechecks without the app). */
interface Page {
  /** Route without leading or trailing slash; "" is the home page. */
  path: string;
  title: string;
  description: string;
  type: "website" | "article";
}

/** Canonical URL: Pages redirects /field to /field/, so the trailing-slash form is the real one. */
const urlOf = (page: Page) => (page.path ? `${site.url}${page.path}/` : site.url);

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Replaces one tag in the shell; fails the build if index.html no longer has it. */
function replaceTag(html: string, pattern: RegExp, tag: string): string {
  if (!pattern.test(html)) throw new Error(`prerender: index.html has no tag matching ${pattern}`);
  return html.replace(pattern, tag);
}

function withHead(shell: string, page: Page): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = escapeHtml(urlOf(page));
  let html = shell;
  html = replaceTag(html, /<title>[^<]*<\/title>/, `<title>${title}</title>`);
  html = replaceTag(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${description}" />`);
  html = replaceTag(html, /<meta property="og:type" content="[^"]*" \/>/, `<meta property="og:type" content="${page.type}" />`);
  html = replaceTag(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${title}" />`);
  html = replaceTag(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${description}" />`);
  html = replaceTag(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`);
  html = replaceTag(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`);
  return html;
}

function sitemap(pages: readonly Page[]): string {
  const urls = pages.map((page) => `  <url><loc>${escapeHtml(urlOf(page))}</loc></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
