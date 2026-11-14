/// <reference types="vitest/config" />
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { site } from "./src/site/config.ts";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      // Fill %SITE_NAME% / %SITE_DESCRIPTION% in index.html from src/site/config.ts.
      name: "site-config-html",
      transformIndexHtml: (html: string) =>
        html.replaceAll("%SITE_NAME%", site.name).replaceAll("%SITE_DESCRIPTION%", site.description),
    },
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  build: {
    // React + Motion + Base UI is ~230 kB gzipped; lessons and Shiki languages split off on their own.
    chunkSizeWarningLimit: 900,
  },
  test: {
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"],
    environment: "node",
  },
});
