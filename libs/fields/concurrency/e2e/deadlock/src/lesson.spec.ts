import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-deadlock-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "concurrency",
  slug: "deadlock",
  title: "Deadlock",
  sections: [
    "The idea",
    "Two transfers that never end",
    "Why your tests did not find it",
    "The fix: everyone in the same order",
    "Four things it needs",
    "Waiting for yourself",
    "In your database",
    "How to recognize one",
  ],
  players: [
    { label: "Two transfers that wait for each other, step by step", steps: 6 },
    { label: "Every situation of two transfers that lock the sender first, step by step", steps: 5 },
    { label: "Every situation when both lock in the same order, step by step", steps: 4 },
  ],
});

test("the map shows the situation nobody gets out of", async ({ page }) => {
  await page.goto("/concurrency/deadlock");
  const player = page.getByRole("region", { name: "Every situation of two transfers that lock the sender first, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("No way out", { exact: true })).toBeVisible();
});
