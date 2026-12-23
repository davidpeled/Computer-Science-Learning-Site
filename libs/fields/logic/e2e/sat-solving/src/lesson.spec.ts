import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-sat-solving-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "sat-solving",
  title: "SAT solving with DPLL",
  sections: [
    "The idea",
    "Watch it solve a package install",
    "When the answer is no",
    "Turning a question into clauses",
    "What modern solvers add",
  ],
  players: [
    { label: "DPLL choosing which packages to install, step by step", steps: 10 },
    { label: "A search in which every branch fails, step by step", steps: 9 },
  ],
});

test("the solver installs version 1 with library b", async ({ page }) => {
  await page.goto("/logic/sat-solving");
  const player = page.getByRole("region", { name: "DPLL choosing which packages to install, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("a = F, b = T, c = F, d = T")).toBeVisible();
});
