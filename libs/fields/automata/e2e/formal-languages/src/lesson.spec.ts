import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-formal-languages-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "formal-languages",
  title: "Alphabets, strings and languages",
  sections: [
    "The idea",
    "All the strings, in order",
    "A machine that decides",
    "Building languages from languages",
    "The Chomsky hierarchy",
  ],
  players: [
    { label: "Σ* in order, step by step", steps: 8 },
    { label: "Deciding abab, step by step", steps: 6 },
  ],
});

test("the hierarchy section links to the Chomsky hierarchy lesson", async ({ page }) => {
  await page.goto("/automata/formal-languages");
  await page.getByRole("link", { name: "The Chomsky hierarchy lesson" }).click();
  await expect(page).toHaveURL(/\/automata\/chomsky-hierarchy$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("The Chomsky hierarchy");
});
