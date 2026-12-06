import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-pumping-lemma-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "pumping-lemma",
  title: "The pumping lemma",
  sections: [
    "The idea",
    "Why long strings loop",
    "The game: aⁿbⁿ is not regular",
    "Your turn: try to escape",
    "Using it well",
  ],
  players: [
    { label: "A DFA going round a loop, step by step", steps: 7 },
    { label: "The pumping game for aⁿbⁿ, step by step", steps: 6 },
  ],
});

test.describe("your turn", () => {
  test("every split the reader picks is pumped out of the language", async ({ page }) => {
    await page.goto("/automata/pumping-lemma");
    const section = page.locator("section#your-turn");
    await expect(section.getByText("Not in L", { exact: true })).toBeVisible();
    await section.getByRole("group", { name: "Length of x" }).getByRole("button", { name: "0", exact: true }).click();
    await section.getByRole("group", { name: "Length of y" }).getByRole("button", { name: "4", exact: true }).click();
    await section.getByRole("group", { name: "Pump i times" }).getByRole("button", { name: "0", exact: true }).click();
    await expect(section.getByText("0 a's and 4 b's: not in L.", { exact: false })).toBeVisible();
    await section.getByRole("group", { name: "Pump i times" }).getByRole("button", { name: "1", exact: true }).click();
    await expect(section.getByText("In L", { exact: true })).toBeVisible();
  });
});
