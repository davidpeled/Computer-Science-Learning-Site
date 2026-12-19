import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-normal-forms-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "normal-forms",
  title: "Equivalence and normal forms",
  sections: ["The idea", "Checking an equivalence", "The laws", "Normal forms from a table", "CNF by rewriting", "Your turn: same or different?", "Using it well"],
  players: [
    { label: "Checking ¬(p ∧ q) ≡ ¬p ∨ ¬q, step by step", steps: 6 },
    { label: "Reading the DNF and CNF of (p → q) ∧ (q → r) off its table, step by step", steps: 11 },
    { label: "Your two formulas, compared row by row", steps: 6 },
  ],
});

test.describe("your turn", () => {
  test("a pair that differs stops at its counterexample", async ({ page }) => {
    await page.goto("/logic/normal-forms");
    const section = page.locator("section#your-turn");
    const result = section.locator("p[aria-live]").first();
    await expect(result).toHaveText("¬(p ∨ q) and ¬p ∧ ¬q are equivalent");

    await section.getByRole("group", { name: "Examples" }).getByRole("button", { name: "p → q ≡ q → p?", exact: true }).click();
    await expect(result).toHaveText("p → q and q → p are not equivalent");
    const player = section.getByRole("region", { name: "Your two formulas, compared row by row", exact: true });
    const next = player.getByRole("button", { name: "Next step", exact: true });
    while (await next.isEnabled()) await next.click();
    await expect(player.getByText("Not equivalent: they differ in row 2", { exact: true })).toBeVisible();

    await section.getByRole("textbox", { name: "Second formula" }).fill("¬q → ¬p");
    await expect(result).toHaveText("p → q and ¬q → ¬p are equivalent");
  });
});
