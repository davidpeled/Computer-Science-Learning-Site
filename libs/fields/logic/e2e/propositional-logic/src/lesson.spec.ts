import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-propositional-logic-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "propositional-logic",
  title: "Propositions and connectives",
  sections: ["The idea", "The five connectives", "A formula is a tree", "Your turn: flip the variables", "Reading implication", "Using it well"],
  players: [{ label: "Evaluating admin ∨ (owner ∧ ¬locked), step by step", steps: 11 }],
});

test.describe("your turn", () => {
  test("flipping a variable changes the value, and a broken formula is explained", async ({ page }) => {
    await page.goto("/logic/propositional-logic");
    const section = page.locator("section#your-turn");
    const result = section.locator("p[aria-live]");
    await expect(result).toHaveText("admin ∨ (owner ∧ ¬locked) is true");

    await section.getByRole("group", { name: "locked", exact: true }).getByRole("button", { name: "T", exact: true }).click();
    await expect(result).toHaveText("admin ∨ (owner ∧ ¬locked) is false");
    await section.getByRole("group", { name: "admin", exact: true }).getByRole("button", { name: "T", exact: true }).click();
    await expect(result).toHaveText("admin ∨ (owner ∧ ¬locked) is true");

    const input = section.getByRole("textbox", { name: "Formula" });
    await input.fill("(p ∧ q");
    await expect(result).toHaveText("A ( is never closed: add the missing ).");
    await input.fill("p -> q");
    await expect(result).toHaveText("p → q is true");
  });
});
