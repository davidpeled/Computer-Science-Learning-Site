import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-rices-theorem-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "rices-theorem",
  title: "Rice's theorem",
  sections: ["The idea", "Watch the proof", "Your turn: does Rice apply?", "What tools do instead"],
  players: [{ label: "Rice's theorem: deciding acceptance from any property, step by step", steps: 9 }],
});

test.describe("your turn", () => {
  test("says whether each answer is right, and why", async ({ page }) => {
    await page.goto("/automata/rices-theorem");
    const section = page.locator("section#your-turn");
    await section.getByRole("group", { name: "Is the program longer than 100 lines?" }).getByRole("button", { name: "Decidable", exact: true }).click();
    await expect(section.getByText("Right: decidable.", { exact: false })).toBeVisible();
    await section.getByRole("group", { name: "Does the program accept the input hello?" }).getByRole("button", { name: "Decidable", exact: true }).click();
    await expect(section.getByText("Not quite: undecidable.", { exact: false })).toBeVisible();
  });
});
