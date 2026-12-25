import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-dafny-typescript-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "dafny-typescript",
  title: "Dafny for LLM-written TypeScript",
  sections: [
    "The idea",
    "From TypeScript to a proof and back",
    "Splitting a bill, three times",
    "Why the third version holds",
    "The promise is your job",
    "Real projects",
    "What the proof does not cover",
    "Try it on your own code",
  ],
  players: [
    { label: "An agent, a translator and a verifier working on one file, step by step", steps: 8 },
    { label: "Three versions of a bill split, tested and then verified, step by step", steps: 10 },
    { label: "The invariant of the bill split, case by case, step by step", steps: 5 },
  ],
});

test("the first version passes its tests and loses a cent", async ({ page }) => {
  await page.goto("/formal-verification/dafny-typescript");
  const player = page.getByRole("region", { name: "Three versions of a bill split, tested and then verified, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  for (let step = 1; step < 5; step++) await next.click();
  await expect(player.getByText("1 cent is missing")).toBeVisible();
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("Proved for every bill")).toBeVisible();
});
