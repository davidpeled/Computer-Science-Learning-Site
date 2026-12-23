import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-buchi-automata-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "buchi-automata",
  title: "Büchi automata and model checking",
  sections: [
    "The idea",
    "Reading a word without an end",
    "Looking for a broken promise",
    "Why the opposite?",
    "The guess matters",
  ],
  players: [
    { label: "A Büchi automaton on two endless words, step by step", steps: 10 },
    { label: "A client checked against its promise with a Büchi automaton, step by step", steps: 11 },
  ],
});

test("the search ends with a client that retries for ever", async ({ page }) => {
  await page.goto("/formal-verification/buchi-automata");
  const player = page.getByRole("region", { name: "A client checked against its promise with a Büchi automaton, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("fails and tries again for ever")).toBeVisible();
});
