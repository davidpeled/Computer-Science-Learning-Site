/**
 * Guards the scaffolding. The `_template` folders are excluded from typecheck and
 * lint (they contain __PLACEHOLDERS__), so this test proves their output is sound:
 * it copies the workspace to a temp dir, scaffolds a new field and one lesson in
 * every field, then runs the real TypeScript compiler and ESLint (including the Nx
 * module-boundary rule) over the new projects.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
let dir;

function run(args) {
  try {
    return execFileSync(process.execPath, args, { cwd: dir, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    throw new Error(`node ${args.join(" ")} failed:\n${error.stdout ?? ""}${error.stderr ?? ""}`);
  }
}

beforeAll(() => {
  dir = mkdtempSync(join(tmpdir(), "scaffold-"));
  const files = ["apps", "libs", "scripts", "plugins", "tools", "package.json", "tsconfig.base.json", "nx.json", "eslint.config.js", "vitest.config.ts"];
  for (const name of files) cpSync(join(ROOT, name), join(dir, name), { recursive: true });
  // Reuse installed dependencies, but not .tmp: tsc writes its build info there.
  mkdirSync(join(dir, "node_modules"));
  for (const entry of readdirSync(join(ROOT, "node_modules"))) {
    if (entry !== ".tmp") symlinkSync(join(ROOT, "node_modules", entry), join(dir, "node_modules", entry));
  }
});

afterAll(() => rmSync(dir, { recursive: true, force: true }));

describe("scaffold scripts", () => {
  it("produce code that typechecks and lints, and register topics as drafts", () => {
    run(["scripts/new-field.mjs", "scratch-field", "Scratch Field", "200"]);
    run(["scripts/new-topic.mjs", "algorithms", "sorting", "scratch-sort", "Scratch sort"]);
    run(["scripts/new-topic.mjs", "design-patterns", "behavioral", "scratch-pattern", "Scratch pattern"]);
    run(["scripts/new-topic.mjs", "scratch-field", "basics", "scratch-thing", "Scratch thing"]);

    const algorithms = readFileSync(join(dir, "libs/fields/algorithms/field/src/topics.ts"), "utf8");
    expect(algorithms.indexOf("scratchSort,")).toBeGreaterThan(algorithms.indexOf("const drafts"));
    expect(readFileSync(join(dir, "libs/fields/registry/src/index.ts"), "utf8")).toContain("scratchField,");

    const fieldOf = { "scratch-sort": "algorithms", "scratch-pattern": "design-patterns", "scratch-thing": "scratch-field" };
    // Every scaffolded lesson is its own Nx project with an alias, and gets its visualizer skill filled from the field's own template.
    const paths = JSON.parse(readFileSync(join(dir, "tsconfig.base.json"), "utf8")).compilerOptions.paths;
    for (const slug of Object.keys(fieldOf)) {
      const lesson = `libs/fields/${fieldOf[slug]}/lessons/${slug}`;
      expect(paths[`@cs/lesson-${slug}`]).toEqual([`${lesson}/src/index.ts`]);
      const project = JSON.parse(readFileSync(join(dir, lesson, "project.json"), "utf8"));
      expect(project.name).toBe(`lesson-${slug}`);
      expect(project.tags).toEqual(["type:lesson", `field:${fieldOf[slug]}`]);
      const skill = readFileSync(join(dir, `plugins/cs-visualizers/skills/visualize-${slug}/SKILL.md`), "utf8");
      expect(skill).toContain(`name: visualize-${slug}`);
      expect(skill, "placeholders must be filled").not.toMatch(/__[A-Z_]+__/);
      expect(existsSync(join(dir, lesson, "src/skill.md")), "skill.md must not stay in the lesson folder").toBe(false);
      // …and its own e2e project, which depends on that lesson only.
      const e2e = JSON.parse(readFileSync(join(dir, `libs/fields/${fieldOf[slug]}/e2e/${slug}/project.json`), "utf8"));
      expect(e2e.name).toBe(`lesson-${slug}-e2e`);
      expect(e2e.implicitDependencies).toEqual([`lesson-${slug}`]);
      const spec = readFileSync(join(dir, `libs/fields/${fieldOf[slug]}/e2e/${slug}/src/lesson.spec.ts`), "utf8");
      expect(spec, "placeholders must be filled").not.toMatch(/__[A-Z_]+__/);
      expect(spec).toContain(`slug: "${slug}"`);
    }
    expect(readFileSync(join(dir, "libs/fields/algorithms/e2e/scratch-sort/src/lesson.spec.ts"), "utf8")).toContain('{ label: "Scratch sort, step by step" }');
    expect(paths["@cs/scratch-field"]).toEqual(["libs/fields/scratch-field/field/src/index.ts"]);
    expect(paths["@cs/scratch-field-shared"]).toEqual(["libs/fields/scratch-field/shared/src/index.ts"]);
    expect(readFileSync(join(dir, "plugins/cs-visualizers/skills/visualize-scratch-pattern/SKILL.md"), "utf8")).toContain('`{{FIELD_HUE}}` = `348`');

    const projects = [
      ...Object.entries(fieldOf).map(([slug, field]) => `libs/fields/${field}/lessons/${slug}`),
      ...Object.entries(fieldOf).map(([slug, field]) => `libs/fields/${field}/e2e/${slug}`),
      "libs/fields/scratch-field/shared",
      "libs/fields/scratch-field/field",
      "libs/fields/registry",
    ];
    for (const project of projects) run(["node_modules/typescript/bin/tsc", "--noEmit", "-p", `${project}/tsconfig.json`]);
    run(["node_modules/eslint/bin/eslint.js", ...projects]);
  }, 240_000);

  it("refuses a topic slug that already has a skill", () => {
    run(["scripts/new-topic.mjs", "algorithms", "sorting", "dupe-check", "Dupe check"]);
    expect(() => run(["scripts/new-topic.mjs", "design-patterns", "behavioral", "dupe-check", "Dupe check"])).toThrow(/already exists/);
  });

  it("rejects an unknown category", () => {
    expect(() => run(["scripts/new-topic.mjs", "algorithms", "nope", "x", "X"])).toThrow(/no category "nope"/);
  });
});
