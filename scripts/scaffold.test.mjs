/**
 * Guards the scaffolding. The `_template` folders are excluded from typecheck and
 * lint (they contain __PLACEHOLDERS__), so this test proves their output is sound:
 * it copies the project to a temp dir, scaffolds a new field and one lesson in
 * every field, then runs the real TypeScript compiler and ESLint over the result.
 */
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync } from "node:fs";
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
  const files = ["src", "scripts", "public", "package.json", "tsconfig.json", "tsconfig.app.json", "tsconfig.node.json", "eslint.config.js", "vite.config.ts", "index.html"];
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

    const algorithms = readFileSync(join(dir, "src/fields/algorithms/topics/index.ts"), "utf8");
    expect(algorithms.indexOf("scratchSort,")).toBeGreaterThan(algorithms.indexOf("const drafts"));
    expect(readFileSync(join(dir, "src/fields/index.ts"), "utf8")).toContain("scratchField,");

    run(["node_modules/typescript/bin/tsc", "-b"]);
    run(["node_modules/eslint/bin/eslint.js", "src"]);
  }, 240_000);

  it("rejects an unknown category", () => {
    expect(() => run(["scripts/new-topic.mjs", "algorithms", "nope", "x", "X"])).toThrow(/no category "nope"/);
  });
});
