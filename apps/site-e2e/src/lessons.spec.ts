import { readdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { expectAccessible, expectRealPage, watchErrors } from "@cs/e2e-kit";

/**
 * The site's pages render, have no console errors and pass axe (WCAG 2 A/AA), in light and dark mode
 * (see playwright.config.ts). Every lesson a reader can reach opens.
 *
 * Fields come from libs/fields/*; lessons are found by crawling each field page, so only
 * what a reader can reach is tested (drafts are left out of production builds).
 * Each lesson's own content is tested in depth by its lesson-<slug>-e2e project
 * (libs/fields/<field>/e2e/<slug>), which runs only when that lesson is affected.
 */
const fields = readdirSync(new URL("../../../libs/fields", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "registry")
  .map((entry) => entry.name);

test("home page", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await expectRealPage(page);
  await expectAccessible(page);
  expect(errors).toEqual([]);
});

test("unknown paths show the not-found page", async ({ page }) => {
  await page.goto("/no-such-field/no-such-lesson");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("This page does not exist.");
});

for (const field of fields) {
  test(`${field}: field page, and every lesson opens`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/${field}`);
    await expectRealPage(page);
    await expectAccessible(page);

    const hrefs = await page
      .locator(`main a[href^="/${field}/"]`)
      .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")!))]);
    expect(hrefs.length, `no lessons linked from /${field}`).toBeGreaterThan(0);

    for (const [index, href] of hrefs.entries()) {
      await test.step(href, async () => {
        await page.goto(href);
        await expectRealPage(page);
        // The lesson page's chrome (header, table of contents, previous and next) is the site's:
        // check it once per field. The lesson's own e2e project runs axe on all of it.
        if (index === 0) await expectAccessible(page);
        expect.soft(errors, `errors on ${href}`).toEqual([]);
        errors.length = 0;
      });
    }
  });
}
