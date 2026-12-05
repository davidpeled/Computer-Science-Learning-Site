/**
 * Enforces the rule: every lesson has its own e2e project, and every lesson e2e project has a lesson.
 *
 *   libs/fields/<field>/lessons/<slug>  ⇄  libs/fields/<field>/e2e/<slug>  (Nx project lesson-<slug>-e2e)
 *
 * The e2e project depends on its lesson only, so `nx affected -t e2e` runs it when that lesson, or what the
 * lesson builds on, changes, and leaves the other lessons' suites alone. `pnpm new:topic` creates it.
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIELDS_DIR, lessonE2eRoot, ROOT } from "./lib.mjs";

const dirs = (path) => (existsSync(path) ? readdirSync(path, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name) : []);
const fields = dirs(FIELDS_DIR).filter((name) => name !== "registry");
const lessons = fields.flatMap((field) => dirs(join(FIELDS_DIR, field, "lessons")).map((slug) => ({ field, slug })));
const suites = fields.flatMap((field) => dirs(join(FIELDS_DIR, field, "e2e")).map((slug) => ({ field, slug })));

describe("lesson e2e projects", () => {
  it("every lesson has an e2e project (run `pnpm new:topic`, or restore it)", () => {
    const missing = lessons.filter(({ field, slug }) => !existsSync(join(ROOT, lessonE2eRoot(field, slug), "project.json")));
    expect(missing.map(({ field, slug }) => lessonE2eRoot(field, slug)), "Lessons without an e2e project").toEqual([]);
  });

  it("every e2e project belongs to a lesson (delete it when you delete its lesson)", () => {
    const orphans = suites.filter(({ field, slug }) => !existsSync(join(FIELDS_DIR, field, "lessons", slug)));
    expect(orphans.map(({ field, slug }) => lessonE2eRoot(field, slug)), "e2e projects without a lesson").toEqual([]);
  });

  it("each e2e project depends on its own lesson only, and tests that lesson's page", () => {
    for (const { field, slug } of suites) {
      const root = join(ROOT, lessonE2eRoot(field, slug));
      const project = JSON.parse(readFileSync(join(root, "project.json"), "utf8"));
      expect(project.name, `${root}/project.json`).toBe(`lesson-${slug}-e2e`);
      expect(project.implicitDependencies, `${root}/project.json`).toEqual([`lesson-${slug}`]);
      expect(Object.keys(project.targets ?? {}), `${root}/project.json`).toContain("e2e");
      const spec = readFileSync(join(root, "src", "lesson.spec.ts"), "utf8");
      expect(spec, `${root}/src/lesson.spec.ts`).toContain(`field: "${field}"`);
      expect(spec, `${root}/src/lesson.spec.ts`).toContain(`slug: "${slug}"`);
    }
  });
});
