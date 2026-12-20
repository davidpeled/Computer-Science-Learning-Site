import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-dpll-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "dpll",
  title: "SAT solving with DPLL",
  sections: ["The idea", "Clauses that force a value", "Watch DPLL", "When there is no answer", "Your turn: the order of guesses", "What modern solvers add"],
  players: [
    { label: "DPLL solving (p ∨ q) ∧ (¬p ∨ r) ∧ (¬r ∨ s) ∧ (¬p ∨ ¬s) ∧ (¬q ∨ r), step by step", steps: 11 },
    { label: "DPLL on four clauses with no solution, step by step", steps: 9 },
    { label: "DPLL on the puzzle, in the order you picked", steps: 6 },
  ],
});

test.describe("your turn", () => {
  test("the branching order changes how much searching it takes", async ({ page }) => {
    await page.goto("/logic/dpll");
    const section = page.locator("section#your-turn");
    const result = section.locator("p[aria-live]").first();
    await expect(result).toHaveText("1 guess, 0 conflicts, 6 steps");
    await section.getByRole("group", { name: "Branch on" }).getByRole("button", { name: "s, r, q, p", exact: true }).click();
    await expect(result).toHaveText("6 guesses, 3 conflicts, 20 steps");
    await section.getByRole("group", { name: "Branch on" }).getByRole("button", { name: "q, p, s, r", exact: true }).click();
    await expect(result).toHaveText("2 guesses, 1 conflict, 10 steps");
  });
});
