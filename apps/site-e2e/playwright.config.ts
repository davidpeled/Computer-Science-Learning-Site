import { fileURLToPath } from "node:url";
import { e2eConfig } from "@cs/e2e-kit";

/**
 * The site's own e2e tests: home, field pages, the not-found page, prerendered heads and a smoke run
 * through every lesson. Each lesson's deep tests (sections, players, axe) live in its own
 * lesson-<slug>-e2e project, so only the lessons a change touches run them.
 */
export default e2eConfig({ name: "site-e2e", testDir: fileURLToPath(new URL("./src", import.meta.url)), port: 4173 });
