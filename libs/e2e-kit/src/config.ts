import { readdirSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, devices, type PlaywrightTestConfig } from "@playwright/test";

/** The repo root, with a trailing slash. */
export const WORKSPACE_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

const FIELDS_DIR = join(WORKSPACE_ROOT, "libs", "fields");

/**
 * The Playwright config every e2e project shares: the production build (`dist/`, served by `vite preview`)
 * in light and dark mode, with animations settled. Nx builds the site before any `e2e` target runs.
 *
 * Each project serves the build on its own port, so Nx can run several e2e projects at once.
 */
export function e2eConfig({ name, testDir, port }: { name: string; testDir: string; port: number }): PlaywrightTestConfig {
  return defineConfig({
    testDir,
    testMatch: "**/*.spec.ts",
    outputDir: join(WORKSPACE_ROOT, "test-results", name),
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    // Nx runs a few e2e projects side by side; keep each one small so they share the machine.
    workers: process.env.CI ? 2 : undefined,
    reporter: process.env.CI ? [["github"], ["list"]] : "list",
    timeout: 120_000,
    use: {
      baseURL: `http://localhost:${port}`,
      // Settle animations instantly so the player and axe see final states.
      reducedMotion: "reduce",
    },
    projects: [
      { name: "light", use: { ...devices["Desktop Chrome"], colorScheme: "light" } },
      { name: "dark", use: { ...devices["Desktop Chrome"], colorScheme: "dark" } },
    ],
    webServer: {
      // --bypass-lock: Nx runs several e2e projects at once, each with its own preview of the same build.
      command: `pnpm exec vite preview apps/site --port ${port} --strictPort --bypass-lock`,
      cwd: WORKSPACE_ROOT,
      url: `http://localhost:${port}`,
      reuseExistingServer: !process.env.CI,
    },
  });
}

/** Every lesson e2e project, as `<field>/<slug>`, sorted: libs/fields/<field>/e2e/<slug>. */
function lessonE2eProjects() {
  return readdirSync(FIELDS_DIR, { withFileTypes: true })
    .filter((field) => field.isDirectory())
    .flatMap((field) => {
      try {
        return readdirSync(join(FIELDS_DIR, field.name, "e2e"), { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => `${field.name}/${entry.name}`);
      } catch {
        return [];
      }
    })
    .sort();
}

/** A port no other e2e project uses: 4300 + this lesson's place among all lesson e2e projects. The site's own e2e uses 4173. */
export function lessonPort(field: string, slug: string) {
  const index = lessonE2eProjects().indexOf(`${field}/${slug}`);
  if (index === -1) throw new Error(`No e2e project at libs/fields/${field}/e2e/${slug}.`);
  return 4300 + index;
}

/**
 * The config of one lesson's e2e project. Call it from libs/fields/<field>/e2e/<slug>/playwright.config.ts
 * with `import.meta.url`: the field and slug come from the folder.
 */
export function lessonConfig(configUrl: string) {
  const dir = dirname(fileURLToPath(configUrl));
  const slug = basename(dir);
  const field = relative(FIELDS_DIR, dir).split(/[\\/]/)[0]!;
  return e2eConfig({ name: `lesson-${slug}-e2e`, testDir: join(dir, "src"), port: lessonPort(field, slug) });
}
