import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-safety-and-liveness-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "safety-and-liveness",
  title: "Safety and liveness",
  sections: [
    "The idea",
    "A lock that is safe and unfair",
    "A lock where every wait ends",
    "Fairness: what you may assume",
    "Telling them apart",
  ],
  players: [
    { label: "A plain lock checked against a safety and a liveness promise, step by step", steps: 8 },
    { label: "Peterson's lock checked for endless waiting, step by step", steps: 6 },
  ],
});

test("the plain lock lets a thread wait for ever", async ({ page }) => {
  await page.goto("/formal-verification/safety-and-liveness");
  const player = page.getByRole("region", { name: "A plain lock checked against a safety and a liveness promise, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("This is called starvation.")).toBeVisible();
});
