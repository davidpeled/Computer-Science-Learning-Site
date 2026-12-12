import { expect, test } from "@playwright/test";
import { describeLesson } from "@cs/e2e-kit";

/**
 * End-to-end tests for this lesson, against the production build (light and dark).
 * Runs when the lesson, or anything it depends on, changes: pnpm exec nx e2e lesson-turing-machine-e2e
 * The shared suite checks the title, the sections, axe, and plays every player to its last step.
 * Keep the lists below in step with the lesson, and add checks of the lesson's own behavior after the call.
 */
describeLesson({
  field: "automata",
  slug: "turing-machine",
  title: "Turing machines",
  sections: ["The idea", "Watch it match 0's with 1's", "The seven parts", "Your turn: run a machine", "Why this machine is the yardstick"],
  players: [
    { label: "A Turing machine deciding 0ⁿ1ⁿ on 0011, step by step", steps: 15 },
    { label: "The Turing machine simulator, step by step", steps: 9 },
  ],
});

test.describe("the simulator", () => {
  test("runs the machine and input the reader picks", async ({ page }) => {
    await page.goto("/automata/turing-machine");
    const section = page.locator("section#simulator");
    const player = section.getByRole("region", { name: "The Turing machine simulator, step by step" });
    const counter = player.getByText(/^\d+ \/ \d+$/);
    const input = section.getByLabel("Input", { exact: true });
    await expect(input).toHaveValue("1011");

    // 0ⁿ1ⁿ on 0101 rejects after five moves.
    await section.getByRole("group", { name: "Machine" }).getByRole("button", { name: "0ⁿ1ⁿ", exact: true }).click();
    await input.fill("0101");
    await expect(counter).toHaveText("1 / 6");
    await player.getByRole("slider").press("End");
    await expect(counter).toHaveText("6 / 6");
    await expect(player.getByText("Rejected", { exact: true })).toBeVisible();

    // Symbols outside the machine's alphabet are ignored.
    await input.fill("0a1b");
    await expect(input).toHaveValue("01");

    // Find a 1 on 000 never stops: the simulator says so.
    await section.getByRole("group", { name: "Machine" }).getByRole("button", { name: "Find a 1", exact: true }).click();
    await input.fill("000");
    await player.getByRole("slider").press("End");
    await expect(player.getByText("Still running", { exact: true })).toBeVisible();
  });
});
