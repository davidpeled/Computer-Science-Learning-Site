import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-quantifiers-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "quantifiers",
  title: "Predicates and quantifiers",
  sections: ["The idea", "The parts", "Checking “for all”", "Negating a quantifier", "The order of quantifiers", "Your turn: change the data", "Using it well"],
  players: [
    { label: "Checking ∀x (Admin(x) → Mfa(x)) on four users, step by step", steps: 5 },
    { label: "Checking ∀x ∃y Reviewed(y, x), then ∃y ∀x Reviewed(y, x), step by step", steps: 10 },
  ],
});

test.describe("your turn", () => {
  test("the claim and its negation follow the data, and no admins makes ∀ true", async ({ page }) => {
    await page.goto("/logic/quantifiers");
    const section = page.locator("section#your-turn");
    const result = section.locator("p[aria-live]");
    await expect(result).toHaveText("∀x (Admin(x) → Mfa(x)) is false, and its negation ∃x (Admin(x) ∧ ¬Mfa(x)) is true, with Cy as the witness.");

    await section.getByRole("group", { name: "Cy", exact: true }).getByRole("button", { name: "Two-factor", exact: true }).click();
    await expect(result).toHaveText("∀x (Admin(x) → Mfa(x)) is true, and its negation ∃x (Admin(x) ∧ ¬Mfa(x)) is false.");

    await section.getByRole("group", { name: "Ana", exact: true }).getByRole("button", { name: "Admin", exact: true }).click();
    await section.getByRole("group", { name: "Cy", exact: true }).getByRole("button", { name: "Admin", exact: true }).click();
    await expect(section.getByText("∀ is true: there are no admins at all", { exact: true })).toBeVisible();
  });
});
