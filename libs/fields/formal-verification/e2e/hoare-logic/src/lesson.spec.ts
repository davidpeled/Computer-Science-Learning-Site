import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-hoare-logic-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "hoare-logic",
  title: "Hoare logic",
  sections: [
    "The idea",
    "Assignment reads backwards",
    "The rules",
    "Proving a loop",
    "What if the loop never ends?",
    "Where you meet it",
  ],
  players: [
    { label: "A swap proved from the last line to the first, step by step", steps: 6 },
    { label: "A loop proved right with its invariant, step by step", steps: 10 },
  ],
});

test("the loop is proved for every n", async ({ page }) => {
  await page.goto("/formal-verification/hoare-logic");
  const player = page.getByRole("region", { name: "A loop proved right with its invariant, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("It covers n = 3 and n = 3,000,000,000")).toBeVisible();
});
