import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { WORKSPACE_ROOT } from "./config";
import { expectAccessible, expectRealPage, watchErrors } from "./page";

/** One step-by-step player on a lesson page: a `VisualizerRoot` with playback controls. */
export interface PlayerSpec {
  /** The player's accessible name: the `label` given to its visualizer. */
  label: string;
  /** How many steps its timeline has, so a changed timeline is noticed. Leave it out to play however many there are. */
  steps?: number;
}

/** What a lesson page shows, in reading order. Keep it in step with the lesson's `lesson.tsx`. */
export interface LessonSpec {
  field: string;
  slug: string;
  /** The topic's title, shown as the page's h1. */
  title: string;
  /** The titles of its `LessonSection`s, in order. */
  sections: string[];
  /** Its players, in page order. */
  players: PlayerSpec[];
}

/**
 * Whether the production build has this lesson. Drafts are left out of production builds,
 * so they are not in `dist/` and their e2e suite is skipped until the topic is published.
 */
export function isPublished(field: string, slug: string) {
  const sitemap = join(WORKSPACE_ROOT, "dist", "sitemap.xml");
  if (!existsSync(sitemap)) throw new Error("No dist/sitemap.xml: build the site first (Nx does it before every e2e target).");
  return readFileSync(sitemap, "utf8").includes(`/${field}/${slug}/</loc>`);
}

const players = (page: Page) =>
  page.locator("section[aria-label]").filter({ has: page.getByRole("button", { name: "Next step", exact: true }) });

/**
 * The end-to-end suite every lesson runs against the production build, in light and dark mode:
 *
 *  - the page opens with its title and its sections in order, with no console errors, and passes axe;
 *  - every player plays from the first step to the last one by one, each step rendering a caption without errors,
 *    passes axe on its last step, and answers the arrow keys and Restart.
 *
 * Add checks of the lesson's own behavior below the call in the lesson's spec file.
 */
export function describeLesson(spec: LessonSpec) {
  const href = `/${spec.field}/${spec.slug}`;

  test.describe(spec.title, () => {
    test.skip(!isPublished(spec.field, spec.slug), `${href} is a draft. Production builds leave it out, so it is tested once published.`);

    let errors: string[] = [];
    test.beforeEach(async ({ page }) => {
      errors = watchErrors(page);
      await page.goto(href);
      await expectRealPage(page);
    });
    test.afterEach(() => {
      expect(errors, `errors on ${href}`).toEqual([]);
    });

    test("shows its title and sections, and passes axe", async ({ page }) => {
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(spec.title);
      await expect(page.locator("main section[aria-labelledby] h2")).toHaveText(spec.sections);
      await expect
        .poll(() => players(page).evaluateAll((all) => all.map((player) => player.getAttribute("aria-label"))))
        .toEqual(spec.players.map((player) => player.label));
      await expectAccessible(page);
    });

    for (const player of spec.players) {
      test(`plays "${player.label}" to the end`, async ({ page }) => {
        const region = page.getByRole("region", { name: player.label, exact: true });
        const counter = region.getByText(/^\d+ \/ \d+$/);
        const caption = region.locator("p[aria-live]").first();
        const previous = region.getByRole("button", { name: "Previous step", exact: true });
        const next = region.getByRole("button", { name: "Next step", exact: true });

        await region.scrollIntoViewIfNeeded();
        await expect(counter).toHaveText(/^1 \/ \d+$/);
        const steps = Number((await counter.textContent())!.split(" / ")[1]);
        if (player.steps !== undefined) expect(steps, "steps in the timeline").toBe(player.steps);
        await expect(previous).toBeDisabled();
        await expect(caption).not.toBeEmpty();

        for (let step = 2; step <= steps; step++) {
          await next.click();
          await expect(counter).toHaveText(`${step} / ${steps}`);
          await expect(caption, `caption of step ${step}`).not.toBeEmpty();
        }
        await expect(next).toBeDisabled();
        await expectAccessible(page, region);

        // The arrow keys step the player that has focus.
        await previous.focus();
        await page.keyboard.press("ArrowLeft");
        await expect(counter).toHaveText(`${steps - 1} / ${steps}`);
        await page.keyboard.press("ArrowRight");
        await expect(counter).toHaveText(`${steps} / ${steps}`);

        await region.getByRole("button", { name: "Restart", exact: true }).click();
        await expect(counter).toHaveText(`1 / ${steps}`);
      });
    }
  });
}
