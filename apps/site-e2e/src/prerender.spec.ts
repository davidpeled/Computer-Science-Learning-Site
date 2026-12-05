import { expect, test } from "@playwright/test";

/**
 * Every published route has a prerendered <route>/index.html with its own <head> (apps/site/prerender.ts),
 * so GitHub Pages serves it with 200 and link previews show the right title. The sitemap lists the same routes.
 */
const SITE_URL = "https://davidpeled.github.io/Computer-Science-Learning-Site/";

test("sitemap routes have their own prerendered head", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]!);
  expect(urls.length).toBeGreaterThan(5);

  const titles = new Set<string>();
  for (const url of urls) {
    expect(url.startsWith(SITE_URL), url).toBe(true);
    const path = url.slice(SITE_URL.length);
    const response = await request.get(`/${path}index.html`);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html, path).toContain(`<link rel="canonical" href="${url}" />`);
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    expect(title, path).toBeTruthy();
    titles.add(title!);
  }
  // One distinct title per page: none fell back to the home page's.
  expect(titles.size).toBe(urls.length);
});

test("every lesson a reader can reach is in the sitemap", async ({ page, request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  await page.goto("/");
  const fields = await page
    .locator('header a[href^="/"], main a[href^="/"]')
    .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")!.split("/")[1]!))].filter(Boolean));
  for (const field of fields) {
    await page.goto(`/${field}`);
    const hrefs = await page.locator(`main a[href^="/${field}/"]`).evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    for (const href of hrefs) expect(sitemap, href).toContain(`<loc>${SITE_URL}${href.slice(1)}/</loc>`);
  }
});

test("link previews have an image", async ({ request }) => {
  const image = await request.get("/og.png");
  expect(image.status()).toBe(200);
  expect(image.headers()["content-type"]).toContain("image/png");
});
