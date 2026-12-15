import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-abstract-syntax-tree-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "abstract-syntax-tree",
  title: "Abstract syntax trees",
  sections: [
    "The idea",
    "Parse tree or AST",
    "Building the tree",
    "Walking the tree",
    "Your turn: precedence and grouping",
    "Statements are trees too",
    "Using it well",
  ],
  players: [
    { label: "A recursive descent parser building the AST of 2 * (3 + 4) - 5, step by step", steps: 14 },
    { label: "Evaluating the AST of 2 * (3 + 4) - 5, step by step", steps: 12 },
    { label: "Your expression, evaluated step by step", steps: 9 },
    { label: "An interpreter running the if statement, step by step", steps: 14 },
  ],
});

test.describe("your turn", () => {
  test("the rules change the tree and the answer, and a broken expression is explained", async ({ page }) => {
    await page.goto("/automata/abstract-syntax-tree");
    const section = page.locator("section#your-turn");
    await expect(section.getByText("Reads as (1 - 2) - 3 = −4")).toBeVisible();

    await section.getByRole("group", { name: "Same level groups" }).getByRole("button", { name: "Right to left", exact: true }).click();
    await expect(section.getByText("Reads as 1 - (2 - 3) = 2")).toBeVisible();

    await section.getByRole("group", { name: "Examples" }).getByRole("button", { name: "2 + 3 * 4", exact: true }).click();
    await section.getByRole("group", { name: "Precedence" }).getByRole("button", { name: "All the same", exact: true }).click();
    await expect(section.getByText("Reads as 2 + (3 * 4) = 14")).toBeVisible();
    await section.getByRole("group", { name: "Same level groups" }).getByRole("button", { name: "Left to right", exact: true }).click();
    await expect(section.getByText("Reads as (2 + 3) * 4 = 20")).toBeVisible();

    const input = section.getByRole("textbox", { name: "Expression" });
    await input.fill("(1 + 2");
    await expect(section.getByText("A ( is never closed: add the missing ).")).toBeVisible();
    await expect(section.getByRole("region", { name: "Your expression, evaluated step by step" })).toHaveCount(0);

    await input.fill("8 / 4 / 2");
    const player = section.getByRole("region", { name: "Your expression, evaluated step by step", exact: true });
    const next = player.getByRole("button", { name: "Next step", exact: true });
    while (await next.isEnabled()) await next.click();
    await expect(player.getByText("The root's value is the answer: 1.")).toBeVisible();
  });
});
