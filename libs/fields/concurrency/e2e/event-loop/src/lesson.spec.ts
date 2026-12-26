import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-event-loop-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "concurrency",
  slug: "event-loop",
  title: "The event loop and async/await",
  sections: [
    "The idea",
    "Who goes first",
    "What await really does",
    "One by one, or together",
    "When nobody gets a turn",
    "Other languages",
  ],
  players: [
    { label: "The event loop choosing what runs next, step by step", steps: 11 },
    { label: "Two async functions taking turns on one thread, step by step", steps: 11 },
    { label: "Three requests awaited one by one and then together, step by step", steps: 7 },
  ],
});

test("the promise prints before the timer", async ({ page }) => {
  await page.goto("/concurrency/event-loop");
  const player = page.getByRole("region", { name: "The event loop choosing what runs next, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("start, end, promise, timeout", { exact: true })).toBeVisible();
});
