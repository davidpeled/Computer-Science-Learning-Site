import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-resolution-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "logic",
  slug: "resolution",
  title: "Resolution",
  sections: ["The idea", "The rule", "A proof, step by step", "Your turn: find the contradiction", "Resolution and DPLL", "Using it well"],
  players: [{ label: "A resolution proof of r, step by step", steps: 8 }],
});

test.describe("your turn", () => {
  test("resolving pairs of clauses reaches the empty clause, and a bad pair is explained", async ({ page }) => {
    await page.goto("/logic/resolution");
    const section = page.locator("section#your-turn");
    const clauses = section.getByRole("list", { name: "Clauses" });
    const result = section.locator("p[aria-live]");
    const clause = (text: string) => clauses.getByRole("button", { name: text, exact: true });

    await clause("p ∨ q").click();
    await clause("¬q ∨ s").click();
    await expect(result).toHaveText("Resolving on q gives p ∨ s. Added as clause 5.");

    await clause("p ∨ q").click();
    await clause("¬s").click();
    await expect(result).toContainText("have no variable that appears plain in one and negated in the other");

    await clause("p ∨ s").click();
    await clause("¬p ∨ s").click();
    await expect(result).toHaveText("Resolving on p gives s. Added as clause 6.");
    await clause("s").click();
    await clause("¬s").click();
    await expect(result).toHaveText("□, the empty clause: the clauses contradict each other, so s follows from p ∨ q, p → s and q → s. Proved in 3 steps.");
  });
});
