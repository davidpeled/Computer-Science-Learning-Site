import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-temporal-logic-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "temporal-logic",
  title: "Temporal logic: LTL and CTL",
  sections: [
    "The idea",
    "The words",
    "Checking one run",
    "Checking a whole map",
    "LTL or CTL?",
    "Formulas that say something else",
  ],
  players: [
    { label: "Every request is answered, checked on two endless runs, step by step", steps: 8 },
    { label: "Can you always get back home, checked on a map of screens, step by step", steps: 8 },
  ],
});

test("a link on the expired page makes the promise hold", async ({ page }) => {
  await page.goto("/formal-verification/temporal-logic");
  const player = page.getByRole("region", { name: "Can you always get back home, checked on a map of screens, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("Now every screen can reach home")).toBeVisible();
});
