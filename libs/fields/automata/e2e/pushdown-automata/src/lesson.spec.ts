import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-pushdown-automata-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "pushdown-automata",
  title: "Pushdown automata",
  sections: [
    "The idea",
    "Reading aⁿbⁿ with a stack",
    "Your turn: feed it a string",
    "Grammars and PDAs are the same power",
    "Using it well",
  ],
  players: [
    { label: "The PDA reading aabb, step by step", steps: 8 },
    { label: "The PDA reading aab, step by step", steps: 6 },
  ],
});

test.describe("your turn", () => {
  test("the reader's input is run on the PDA, with the stack beside it", async ({ page }) => {
    await page.goto("/automata/pushdown-automata");
    const section = page.locator("section#your-turn");
    await section.getByRole("group", { name: "Input" }).getByRole("button", { name: "aaabbb", exact: true }).click();
    const player = section.getByRole("region", { name: "The PDA reading aaabbb, step by step", exact: true });
    await expect(player).toBeVisible();
    await player.getByRole("button", { name: "Next step", exact: true }).click();
    await player.getByRole("button", { name: "Next step", exact: true }).click();
    await expect(player.getByRole("group", { name: "Stack" })).toContainText("A");
    await section.getByRole("group", { name: "Input" }).getByRole("button", { name: "ba", exact: true }).click();
    await expect(section.getByRole("region", { name: "The PDA reading ba, step by step", exact: true })).toBeVisible();
  });
});
