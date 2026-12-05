import { readdirSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/**
 * Every published page renders, has no console errors, passes axe (WCAG 2 A/AA),
 * and every lesson's player steps forward. Runs in light and dark mode (see playwright.config.ts).
 *
 * Fields come from libs/fields/*; lessons are found by crawling each field page, so only
 * what a reader can reach is tested (drafts are left out of production builds).
 */
const fields = readdirSync(new URL("../../../libs/fields", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && entry.name !== "registry")
  .map((entry) => entry.name);

/** Collects uncaught errors and console errors while a page is open. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

async function expectAccessible(page: Page) {
  // Check final states, not colors halfway through a transition.
  // Motion's entrance fades run even with reduced motion, so wait for them to finish too.
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
  const summary = violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => `${n.target.join(" ")}  ${n.any[0]?.message ?? ""}`).join("\n    ")}`,
  );
  expect.soft(summary, `axe violations on ${page.url()}`).toEqual([]);
}

async function expectRealPage(page: Page) {
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();
  await expect(heading).not.toHaveText("This page does not exist.");
}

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
  test(`${field}: field page and every lesson`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto(`/${field}`);
    await expectRealPage(page);
    await expectAccessible(page);

    const hrefs = await page
      .locator(`main a[href^="/${field}/"]`)
      .evaluateAll((links) => [...new Set(links.map((link) => link.getAttribute("href")!))]);
    expect(hrefs.length, `no lessons linked from /${field}`).toBeGreaterThan(0);

    for (const href of hrefs) {
      await test.step(href, async () => {
        await page.goto(href);
        await expectRealPage(page);

        // Step the first player forward a few times: each step must render without errors.
        const next = page.getByRole("button", { name: "Next step" }).first();
        if (await next.count()) {
          for (let i = 0; i < 3 && (await next.isEnabled()); i++) await next.click();
          await expect(page.getByRole("button", { name: "Previous step" }).first()).toBeEnabled();
        }

        await expectAccessible(page);
        expect.soft(errors, `errors on ${href}`).toEqual([]);
        errors.length = 0;
      });
    }
  });
}
