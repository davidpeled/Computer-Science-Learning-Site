import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-interleavings-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "formal-verification",
  slug: "interleavings",
  title: "Introduction to formal verification",
  sections: [
    "The idea",
    "A bug that hides from tests",
    "Every order in one picture",
    "The same check after the fix",
    "Why you cannot just try them all",
    "Two ways to be sure",
    "What a proof does not tell you",
  ],
  players: [
    { label: "Two requests counting a visit, in two different orders, step by step", steps: 11 },
    { label: "Every order of two requests as one graph, step by step", steps: 6 },
    { label: "Every order of two requests that take a lock, step by step", steps: 5 },
  ],
});

test("the bad order ends with one visit lost", async ({ page }) => {
  await page.goto("/formal-verification/interleavings");
  const player = page.getByRole("region", { name: "Two requests counting a visit, in two different orders, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("In the order A, B, A, B one visit is lost.")).toBeVisible();
});

test("with the lock, every order ends with both visits counted", async ({ page }) => {
  await page.goto("/formal-verification/interleavings");
  const player = page.getByRole("region", { name: "Every order of two requests that take a lock, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("the only one with no way on has visits at 2")).toBeVisible();
});
