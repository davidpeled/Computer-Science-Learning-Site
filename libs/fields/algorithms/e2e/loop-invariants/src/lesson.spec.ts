import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-loop-invariants-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "algorithms",
  slug: "loop-invariants",
  title: "Loop invariants",
  sections: [
    "The idea",
    "Watch a sentence stay true",
    "Being sure that something is not there",
    "Catching a bug in the act",
    "Finding the invariant",
    "Using it well",
  ],
  players: [
    { label: "Finding the largest item with its invariant, step by step", steps: 12 },
    { label: "Binary search for 50 with its invariant, step by step", steps: 10 },
    { label: "A wrong search breaking its invariant, step by step", steps: 4 },
  ],
});

test("the wrong search ends on a wrong answer, next to the right one", async ({ page }) => {
  await page.goto("/algorithms/loop-invariants");
  const player = page.getByRole("region", { name: "A wrong search breaking its invariant, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("The code runs on and returns 15, but the answer was 21.")).toBeVisible();
});
