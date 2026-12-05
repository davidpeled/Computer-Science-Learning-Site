import { defineConfig, devices } from "@playwright/test";

/**
 * Smoke and accessibility tests against the production build (`dist/`, served by `vite preview`).
 * Run with `pnpm e2e`; Nx builds the site first.
 */
const port = 4173;

export default defineConfig({
  testDir: "./src",
  testMatch: "**/*.spec.ts",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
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
    command: `pnpm exec vite preview apps/site --port ${port} --strictPort`,
    cwd: "../..",
    url: `http://localhost:${port}`,
    reuseExistingServer: !process.env.CI,
  },
});
