import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-race-conditions-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "concurrency",
  slug: "race-conditions",
  title: "Race conditions",
  sections: [
    "The idea",
    "The last seat, sold twice",
    "Close the gap",
    "The answer that comes too late",
    "Two callers, one empty cache",
    "Which fix for which race",
    "How to find them",
  ],
  players: [
    { label: "Two buyers and one free seat, in two orders, step by step", steps: 13 },
    { label: "Two buyers and one atomic update, step by step", steps: 4 },
    { label: "A search box that shows an old answer, step by step", steps: 5 },
    { label: "A search box that ignores old answers, step by step", steps: 4 },
  ],
});

test("the seat is sold twice", async ({ page }) => {
  await page.goto("/concurrency/race-conditions");
  const player = page.getByRole("region", { name: "Two buyers and one free seat, in two orders, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("1 seat, 2 tickets", { exact: true })).toBeVisible();
});
