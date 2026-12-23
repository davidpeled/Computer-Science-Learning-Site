import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-product-construction-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "product-construction",
  title: "Running two automata at once: the product construction",
  sections: [
    "The idea",
    "Watch the pairs get built",
    "Three machines, one input",
    "And, or, but not",
    "Finding a bug with a product",
    "What it costs",
  ],
  players: [
    { label: "The product construction, step by step", steps: 11 },
    { label: "Both machines and their product reading abab, step by step", steps: 6 },
    { label: "Searching a worker for a run that locks twice, step by step", steps: 6 },
  ],
});

test("the search ends with the run that breaks the rule", async ({ page }) => {
  await page.goto("/automata/product-construction");
  const player = page.getByRole("region", { name: "Searching a worker for a run that locks twice, step by step", exact: true });
  const next = player.getByRole("button", { name: "Next step", exact: true });
  while (await next.isEnabled()) await next.click();
  await expect(player.getByText("lock, then lock")).toBeVisible();
});
