import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-semaphores-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "concurrency",
  slug: "semaphores",
  title: "Semaphores",
  sections: [
    "The idea",
    "Why not all at once?",
    "Two at a time",
    "The same thing with workers",
    "Which number?",
    "Three traps",
  ],
  players: [
    { label: "Five downloads with two permits, step by step", steps: 7 },
    { label: "Two workers sharing one list of files, step by step", steps: 5 },
  ],
});

test("never more than two downloads run at once", async ({ page }) => {
  await page.goto("/concurrency/semaphores");
  const player = page.getByRole("region", { name: "Five downloads with two permits, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("500 ms, never more than 2 at once", { exact: true })).toBeVisible();
});
