import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-program-semantics-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "program-semantics",
  title: "Program semantics",
  sections: [
    "The idea",
    "One small step at a time",
    "The whole run as one tree",
    "Three ways a run can go",
    "When two programs are the same",
    "Three styles",
  ],
  players: [
    { label: "A program run by its rules, one small step at a time", steps: 9 },
    { label: "The loop as a tree of results, step by step", steps: 9 },
  ],
});

test("the run ends with the sum", async ({ page }) => {
  await page.goto("/formal-verification/program-semantics");
  const player = page.getByRole("region", { name: "A program run by its rules, one small step at a time", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("what it means for n = 2 is s = 3")).toBeVisible();
});
