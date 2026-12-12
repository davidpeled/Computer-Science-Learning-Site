import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-cyk-parsing-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "cyk-parsing",
  title: "Parsing with CYK",
  sections: [
    "The idea",
    "First, Chomsky normal form",
    "Filling the table",
    "Your turn: parse a string",
    "Using it well",
  ],
  players: [
    { label: "CYK filling the table for (()), step by step", steps: 9 },
    { label: "CYK on ()(), step by step", steps: 9 },
  ],
});

test.describe("your turn", () => {
  test("the reader's word is parsed, and an unbalanced one is rejected", async ({ page }) => {
    await page.goto("/automata/cyk-parsing");
    const section = page.locator("section#your-turn");
    await section.getByRole("group", { name: "Word" }).getByRole("button", { name: "(()", exact: true }).click();
    const player = section.getByRole("region", { name: "CYK on ((), step by step", exact: true });
    await expect(player).toBeVisible();
    const next = player.getByRole("button", { name: "Next step", exact: true });
    while (await next.isEnabled()) await next.click();
    await expect(player.getByText("Not in L", { exact: true })).toBeVisible();
  });
});
