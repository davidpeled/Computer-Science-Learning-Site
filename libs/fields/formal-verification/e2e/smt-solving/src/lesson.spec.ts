import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-smt-solving-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "smt-solving",
  title: "SMT solving",
  sections: [
    "The idea",
    "Watch the two solvers talk",
    "Inside the number solver",
    "Proving by failing to refute",
    "Theories for code",
    "What to expect from a solver",
  ],
  players: [
    { label: "A SAT solver and a number solver taking turns, step by step", steps: 6 },
    { label: "Facts about times as a graph, and a circle that proves them impossible, step by step", steps: 7 },
  ],
});

test("the two solvers agree on starting times", async ({ page }) => {
  await page.goto("/formal-verification/smt-solving");
  const player = page.getByRole("region", { name: "A SAT solver and a number solver taking turns, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("B starts at minute 0 and A at minute 2")).toBeVisible();
});
