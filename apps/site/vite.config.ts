import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { prerender } from "./prerender.ts";
import { site } from "./src/site/config.ts";

export default defineConfig({
  // Where the site is served from. GitHub Pages serves a project site under /<repo>/,
  // so the deploy workflow sets BASE_PATH; everything else (dev, other hosts) uses "/".
  base: process.env.BASE_PATH ?? "/",
  // Resolve @cs/* from tsconfig.base.json paths, through the app's tsconfig.
  resolve: { tsconfigPaths: true },
  plugins: [
    react(),
    tailwindcss(),
    {
      // Fill %SITE_NAME% / %SITE_DESCRIPTION% / %SITE_URL% in index.html from src/site/config.ts.
      name: "site-config-html",
      transformIndexHtml: (html: string) =>
        html
          .replaceAll("%SITE_NAME%", site.name)
          .replaceAll("%SITE_DESCRIPTION%", site.description)
          .replaceAll("%SITE_URL%", site.url),
    },
    // Per-route index.html with its own <head>, plus sitemap.xml and robots.txt (see prerender.ts).
    prerender(),
  ],
  build: {
    // The static site lands in <repo>/dist, as before the move to Nx.
    outDir: "../../dist",
    emptyOutDir: true,
    // React + Motion + Base UI is ~230 kB gzipped; lessons and Shiki languages split off on their own.
    chunkSizeWarningLimit: 900,
  },
});
