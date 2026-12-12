import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-cfl-pumping-lemma-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "cfl-pumping-lemma",
  title: "The pumping lemma for context-free languages",
  sections: [
    "The idea",
    "Why long strings pump",
    "The game: aⁿbⁿcⁿ is not context-free",
    "Your turn: try to escape",
    "Using it well",
  ],
  players: [
    { label: "A repeated variable in a parse tree, step by step", steps: 6 },
    { label: "The pumping game for aⁿbⁿcⁿ, step by step", steps: 6 },
  ],
});

test.describe("your turn", () => {
  test("every split the reader picks is pumped out of the language", async ({ page }) => {
    await page.goto("/automata/cfl-pumping-lemma");
    const section = page.locator("section#your-turn");
    await expect(section.getByText("3 a's, 5 b's and 3 c's: not in L.", { exact: false })).toBeVisible();
    await section.getByRole("group", { name: "Length of v" }).getByRole("button", { name: "0", exact: true }).click();
    await section.getByRole("group", { name: "Length of x" }).getByRole("button", { name: "0", exact: true }).click();
    await section.getByRole("group", { name: "Length of y" }).getByRole("button", { name: "3", exact: true }).click();
    await section.getByRole("group", { name: "Where v starts" }).getByRole("button", { name: "6", exact: true }).click();
    await section.getByRole("group", { name: "Pump i times" }).getByRole("button", { name: "0", exact: true }).click();
    await expect(section.getByText("3 a's, 3 b's and 0 c's: not in L.", { exact: false })).toBeVisible();
    await section.getByRole("group", { name: "Pump i times" }).getByRole("button", { name: "1", exact: true }).click();
    await expect(section.getByText("In L", { exact: true })).toBeVisible();
  });
});
