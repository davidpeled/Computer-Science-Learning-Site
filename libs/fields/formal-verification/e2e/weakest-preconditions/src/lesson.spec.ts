import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-weakest-preconditions-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "weakest-preconditions",
  title: "Weakest preconditions",
  sections: [
    "The idea",
    "What does this code need?",
    "A function over programs",
    "A loop leaves things to prove",
    "How the tools work",
  ],
  players: [
    { label: "The weakest precondition of a clamp, step by step", steps: 7 },
    { label: "The proof obligations of a loop with a weak and a strong invariant, step by step", steps: 10 },
  ],
});

test("the clamp needs its bounds in order, and nothing else", async ({ page }) => {
  await page.goto("/formal-verification/weakest-preconditions");
  const player = page.getByRole("region", { name: "The weakest precondition of a clamp, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("the code is right whenever lo ≤ hi")).toBeVisible();
});
