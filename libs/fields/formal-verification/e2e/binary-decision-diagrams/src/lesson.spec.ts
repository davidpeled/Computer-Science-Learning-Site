import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-binary-decision-diagrams-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "binary-decision-diagrams",
  title: "Binary decision diagrams",
  sections: [
    "The idea",
    "From a tree to a diagram",
    "Never build the big one",
    "Exploring without looking at states",
    "The order of the questions",
    "Diagrams or solvers?",
  ],
  players: [
    { label: "A decision tree shrinking to a diagram, step by step", steps: 8 },
    { label: "A thousand states explored as decision diagrams, step by step", steps: 12 },
  ],
});

test("the door needs 3 questions instead of 7", async ({ page }) => {
  await page.goto("/formal-verification/binary-decision-diagrams");
  const player = page.getByRole("region", { name: "A decision tree shrinking to a diagram, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("with 3 questions instead of 7")).toBeVisible();
});

test("exploring stops when the set of states no longer changes", async ({ page }) => {
  await page.goto("/formal-verification/binary-decision-diagrams");
  const player = page.getByRole("region", { name: "A thousand states explored as decision diagrams, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("One more round gives the very same diagram.")).toBeVisible();
});
