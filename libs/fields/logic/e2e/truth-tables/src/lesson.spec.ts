import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-truth-tables-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "truth-tables",
  title: "Truth tables",
  sections: ["The idea", "Building a table", "Always, never or sometimes", "Your turn: tabulate a formula", "Checking an argument", "Using it well"],
  players: [
    { label: "Building the truth table of ((p → q) ∧ p) → q, step by step", steps: 8 },
    { label: "The truth table of your formula, step by step", steps: 10 },
  ],
});

test.describe("your turn", () => {
  test("a typed formula gets its table and its verdict", async ({ page }) => {
    await page.goto("/logic/truth-tables");
    const section = page.locator("section#your-turn");
    const result = section.locator("p[aria-live]").first();
    await expect(result).toHaveText("((p → q) ∧ ¬q) → ¬p: A tautology: true in all 4 rows");

    await section.getByRole("group", { name: "Examples" }).getByRole("button", { name: "p ∨ q → p", exact: true }).click();
    await expect(result).toHaveText("(p ∨ q) → p: Satisfiable, not a tautology: true in 3 of 4 rows");

    const input = section.getByRole("textbox", { name: "Formula" });
    await input.fill("p & !p");
    await expect(result).toHaveText("p ∧ ¬p: A contradiction: false in all 2 rows");
    const player = section.getByRole("region", { name: "The truth table of your formula, step by step", exact: true });
    const next = player.getByRole("button", { name: "Next step", exact: true });
    while (await next.isEnabled()) await next.click();
    await expect(player.getByText("A contradiction: false in all 2 rows", { exact: true })).toBeVisible();

    await input.fill("a ∧ b ∧ c ∧ d ∧ e");
    await expect(result).toHaveText("Use at most 4 variables: 5 would already need 32 rows.");
  });
});
