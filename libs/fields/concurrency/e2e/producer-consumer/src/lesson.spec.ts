import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-producer-consumer-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "concurrency",
  slug: "producer-consumer",
  title: "Producer-consumer queues",
  sections: [
    "The idea",
    "A queue that can be full",
    "A queue without a limit",
    "What to do when it is full",
    "Several consumers",
    "You have already used this",
  ],
  players: [
    { label: "A fast producer and a queue with room for two, step by step", steps: 9 },
    { label: "A fast producer and a queue without a limit, step by step", steps: 9 },
  ],
});

test("the queue never holds more than its limit", async ({ page }) => {
  await page.goto("/concurrency/producer-consumer");
  const player = page.getByRole("region", { name: "A fast producer and a queue with room for two, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("Never more than 2 in the queue", { exact: true })).toBeVisible();
});

test("on a phone, the table follows the moment a step is about", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("/concurrency/producer-consumer");
  const player = page.getByRole("region", { name: "A fast producer and a queue with room for two, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  for (let step = 2; step <= 8; step++) await next.click();
  // Compared with the player's own box: the controls may have scrolled the table up, out of the viewport.
  const cell = (await player.getByRole("cell", { name: "takes 4", exact: true }).boundingBox())!;
  const box = (await player.boundingBox())!;
  expect(cell.x).toBeGreaterThan(box.x);
  expect(cell.x + cell.width).toBeLessThanOrEqual(box.x + box.width);
});
