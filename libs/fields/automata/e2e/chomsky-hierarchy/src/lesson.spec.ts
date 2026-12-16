import { expect, test } from "@playwright/test";
import { describeLesson, expectRealPage } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-chomsky-hierarchy-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "chomsky-hierarchy",
  title: "The Chomsky hierarchy",
  sections: [
    "The idea",
    "The four levels",
    "Grammars: what a rule may look like",
    "Type 3 runs out of states",
    "Type 2 runs out of stack",
    "Type 1: a tape the size of the input",
    "Type 0: a tape without end",
    "Where each level shows up in code",
  ],
  players: [
    { label: "A finite automaton tries aⁿbⁿ, step by step", steps: 7 },
    { label: "A pushdown automaton tries aⁿbⁿcⁿ, step by step", steps: 8 },
    { label: "A linear-bounded automaton decides aⁿbⁿcⁿ, step by step", steps: 31 },
  ],
});

const LEVELS = ["recursively enumerable", "context-sensitive", "context-free", "regular"];

test.describe("The Chomsky hierarchy links", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/automata/chomsky-hierarchy");
    await expectRealPage(page);
  });

  test("every level lists its lessons, and every lesson link opens a real page", async ({ page }) => {
    const targets: string[] = [];
    for (const level of LEVELS) {
      const links = page.getByRole("navigation", { name: `Lessons on ${level} languages`, exact: true }).getByRole("link");
      await expect(links.first(), level).toBeVisible();
      for (const href of await links.evaluateAll((all) => all.map((a) => a.getAttribute("href") ?? ""))) {
        if (!href.startsWith("#") && !targets.includes(href)) targets.push(href);
      }
    }
    expect(targets.length).toBeGreaterThanOrEqual(14);
    for (const href of targets) {
      await page.goto(href);
      await expectRealPage(page);
      if (href.includes("#")) await expect(page.locator(`[id="${href.split("#")[1]}"]`), href).toBeVisible();
    }
  });

  test("a link moves inside the app, without reloading the page", async ({ page }) => {
    await page.evaluate(() => ((window as unknown as { marker: boolean }).marker = true));
    await page.getByRole("navigation", { name: "Lessons on context-free languages", exact: true }).getByRole("link", { name: "Pushdown automata" }).click();
    await expect(page).toHaveURL(/\/automata\/pushdown-automata$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pushdown automata");
    expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(true);
  });
});
