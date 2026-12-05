import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page } from "@playwright/test";

/** Collects uncaught errors and console errors while a page is open. Read it, then empty it with `errors.length = 0`. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(`console: ${message.text()}`);
  });
  return errors;
}

/**
 * Turns off transitions and waits for running animations, so checks see final states
 * and not colors halfway through a transition. Motion's entrance fades run even with reduced motion.
 */
export async function settle(page: Page) {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.waitForFunction(() => document.getAnimations().every((animation) => animation.playState !== "running"));
}

/** axe (WCAG 2.0 and 2.1, A and AA) on the page, or only inside `within`. Soft: the test goes on and lists every violation. */
export async function expectAccessible(page: Page, within?: Locator) {
  await settle(page);
  let axe = new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]);
  if (within) {
    // axe takes a CSS selector, so mark the element for it.
    await within.evaluate((element) => element.setAttribute("data-axe-scope", ""));
    axe = axe.include("[data-axe-scope]");
  }
  const { violations } = await axe.analyze();
  if (within) await within.evaluate((element) => element.removeAttribute("data-axe-scope"));
  const summary = violations.map(
    (v) => `${v.id} (${v.impact}): ${v.help}\n    ${v.nodes.map((n) => `${n.target.join(" ")}  ${n.any[0]?.message ?? ""}`).join("\n    ")}`,
  );
  expect.soft(summary, `axe violations on ${page.url()}`).toEqual([]);
}

/** The page has its own h1, not the not-found page's. */
export async function expectRealPage(page: Page) {
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();
  await expect(heading).not.toHaveText("This page does not exist.");
}
