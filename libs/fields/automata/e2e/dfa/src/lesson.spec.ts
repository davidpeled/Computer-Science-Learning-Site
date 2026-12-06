import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-dfa-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "dfa",
  title: "Deterministic finite automata",
  sections: [
    "The idea",
    "Watch it read a number",
    "The five parts",
    "When it says no",
    "Where DFAs show up",
  ],
  players: [
    { label: "The DFA reading 1100, step by step", steps: 6 },
    { label: "The DFA reading 111, step by step", steps: 5 },
  ],
});

test.describe("the DFA's verdicts", () => {
  test("ends the run on 1100 with the word Accepted and the run on 111 with Rejected", async ({ page }) => {
    await page.goto("/automata/dfa");
    for (const [label, verdict] of [["The DFA reading 1100, step by step", "Accepted"], ["The DFA reading 111, step by step", "Rejected"]] as const) {
      const player = page.getByRole("region", { name: label, exact: true });
      const next = player.getByRole("button", { name: "Next step", exact: true });
      await expect(player.getByText(verdict, { exact: true })).toHaveCount(0);
      while (await next.isEnabled()) await next.click();
      await expect(player.getByText(verdict, { exact: true })).toBeVisible();
    }
  });
});
