import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { site } from "./src/site/config.ts";

export default defineConfig({
  // Resolve @cs/* from tsconfig.base.json paths, through the app's tsconfig.
  resolve: { tsconfigPaths: true },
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
  build: {
    // The static site lands in <repo>/dist, as before the move to Nx.
    outDir: "../../dist",
    emptyOutDir: true,
    // React + Motion + Base UI is ~230 kB gzipped; lessons and Shiki languages split off on their own.
    chunkSizeWarningLimit: 900,
  },
});
