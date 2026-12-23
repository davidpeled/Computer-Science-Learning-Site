import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-transition-systems-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "transition-systems",
  title: "Transition systems",
  sections: [
    "The idea",
    "Searching a broken lock",
    "A lock with nothing to find",
    "The search is a few lines",
    "What to put in a state",
  ],
  players: [
    { label: "A search through the states of a broken lock, step by step", steps: 9 },
    { label: "Every state of Peterson's lock, step by step", steps: 6 },
  ],
});

test("the search ends with the shortest run that breaks the lock", async ({ page }) => {
  await page.goto("/formal-verification/transition-systems");
  const player = page.getByRole("region", { name: "A search through the states of a broken lock, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("The way there is A, B, A, B")).toBeVisible();
});

test("Peterson's lock is searched to the end without a bad state", async ({ page }) => {
  await page.goto("/formal-verification/transition-systems");
  const player = page.getByRole("region", { name: "Every state of Peterson's lock, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("10 reachable states")).toBeVisible();
});
