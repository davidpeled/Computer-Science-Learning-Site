/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/**
 * One Vitest config for every Nx project. Each project's `test` target runs
 * `vitest run --dir <projectRoot> --config vitest.config.ts` from the workspace root, so it only picks up that project's tests.
 */
export default defineConfig({
  plugins: [react()],
  // Resolve @cs/* from tsconfig.base.json paths, through each project's tsconfig.
  resolve: { tsconfigPaths: true },
  test: {
    include: ["**/*.test.{ts,tsx,mjs}"],
    environment: "node",
  },
});
