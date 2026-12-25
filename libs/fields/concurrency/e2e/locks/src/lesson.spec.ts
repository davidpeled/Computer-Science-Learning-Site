import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-locks-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "concurrency",
  slug: "locks",
  title: "Locks",
  sections: [
    "The idea",
    "A lock in twenty lines",
    "Cover the read, not only the write",
    "What a lock costs",
    "More than one server",
    "Do you need a lock at all?",
  ],
  players: [
    { label: "Three callers and one lock, step by step", steps: 7 },
    { label: "Two withdrawals with a lock around the write only, step by step", steps: 6 },
    { label: "Two withdrawals with a lock around everything, step by step", steps: 8 },
    { label: "One lock for all payments and then one per account, step by step", steps: 6 },
  ],
});

test("a lock around the write only pays out too much", async ({ page }) => {
  await page.goto("/concurrency/locks");
  const player = page.getByRole("region", { name: "Two withdrawals with a lock around the write only, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("130 paid out of 100", { exact: true })).toBeVisible();
});
