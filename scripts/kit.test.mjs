/**
 * Guards the visualization kit that the cs-visualizers plugin ships:
 *  - the committed output matches its sources and the site's design tokens (no drift),
 *  - the worked example is a valid scenario,
 *  - the validator catches the mistakes an assistant is most likely to make.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { GEOMETRY_FILES, KIT_DIR, buildKit, geometryToPlainJs, tokensToPlainCss } from "./build-visualizer-kit.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const { validateScenario } = createRequire(import.meta.url)("../tools/visualizer-kit/validate.cjs");

const diagram = () => ({
  kind: "diagram",
  nodes: [
    { id: "a", label: "A", kind: "client", x: 10, y: 50 },
    { id: "b", label: "B", kind: "class", x: 80, y: 50 },
  ],
  edges: [{ id: "a-b", from: "a", to: "b", kind: "uses" }],
  steps: [{ caption: "A calls B.", line: 1, marks: { a: "focus", "a-b": "focus" }, message: { edge: "a-b", label: "go()" } }],
});

describe("kit build", () => {
  it("committed files are up to date (run `pnpm build:kit`)", () => {
    for (const [path, content] of Object.entries(buildKit())) {
      expect(readFileSync(join(KIT_DIR, path), "utf8"), `${path} is stale: run pnpm build:kit`).toBe(content);
    }
  });

  it("turns the site's Tailwind tokens into plain CSS", () => {
    const css = tokensToPlainCss(readFileSync(join(ROOT, "src/design-system/tokens/tokens.css"), "utf8"));
    expect(css).toContain(":root {");
    expect(css).not.toContain("@theme");
    expect(css).not.toContain("--color-*: initial");
    expect(css).toContain("--color-viz-focus");
  });

  it("keeps the kit folder entirely generated (no hand-written strays)", () => {
    const list = (dir, prefix = "") =>
      readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? list(join(dir, name), `${prefix}${name}/`) : [`${prefix}${name}`]));
    // .DS_Store is macOS noise (browsing the folder creates it) and is gitignored, so it is not a hand-written file.
    expect(list(KIT_DIR).filter((file) => !file.endsWith(".DS_Store")).sort()).toEqual(Object.keys(buildKit()).sort());
  });

  it("has one source for the diagram geometry: the site's geometry.ts", () => {
    expect(readFileSync(join(ROOT, "tools/visualizer-kit/kit.js"), "utf8"), "kit.js must not carry its own copy").not.toMatch(/function (endpoints|restPoint)\b/);
    const template = buildKit()["template.html"];
    expect(template.match(/function endpoints\(/g)).toHaveLength(1);
    expect(template.match(/function restPoint\(/g)).toHaveLength(1);
    expect(template.match(/function bucketLayout\(/g)).toHaveLength(1);
    expect(template.match(/function stackLayout\(/g)).toHaveLength(1);
    expect(template.match(/function queueLayout\(/g)).toHaveLength(1);
    expect(template.match(/function bubbleWidthPercent\(/g)).toHaveLength(1);
    expect(readFileSync(join(ROOT, "tools/visualizer-kit/kit.js"), "utf8"), "kit.js must not carry its own bubble sizes").not.toMatch(/BUBBLE_(MIN|MAX)\b|BUBBLE_LIFT_REM\s*=/);
    expect(template, "export keywords must be stripped").not.toMatch(/^\s*export\b/m);
  });

  it("inlines geometry files that cannot collide: no imports, and no top-level name defined twice", () => {
    const owner = new Map();
    for (const file of GEOMETRY_FILES) {
      const source = readFileSync(join(ROOT, "src/fields", file), "utf8");
      expect(source, `${file} must be dependency-free`).not.toMatch(/^\s*import\b/m);
      geometryToPlainJs(source); // throws if anything but plain exported declarations is left
      for (const [, name] of source.matchAll(/^(?:export\s+)?(?:function|const)\s+([A-Za-z_$][\w$]*)/gm)) {
        expect(owner.get(name), `"${name}" is defined in both ${owner.get(name)} and ${file}: the kit inlines them into one scope`).toBeUndefined();
        owner.set(name, file);
      }
    }
    expect(owner.size).toBeGreaterThan(10);
  });

  it("never puts a closing script tag inside inlined sources", () => {
    for (const file of ["kit.js", "validate.cjs"]) {
      expect(readFileSync(join(ROOT, "tools/visualizer-kit", file), "utf8"), file).not.toMatch(/<\/script/i);
    }
  });
});

describe("examples", () => {
  it("are valid scenarios", () => {
    const dir = join(KIT_DIR, "examples");
    for (const name of readdirSync(dir)) {
      const html = readFileSync(join(dir, name), "utf8");
      const scenario = html.match(/<script type="application\/json" id="scenario">([\s\S]*?)<\/script>/)?.[1];
      expect(scenario, `${name} has no scenario`).toBeTruthy();
      expect(validateScenario(JSON.parse(scenario)), name).toEqual([]);
      // A page without the kit script shows an empty "Watch it work" section, which is exactly what went unnoticed once.
      expect(html, `${name} must inline the kit script`).toContain("function initVisualizer(");
    }
  });
});

describe("validateScenario", () => {
  it("accepts a correct diagram", () => {
    expect(validateScenario(diagram())).toEqual([]);
  });

  it("catches references to things that do not exist", () => {
    const sc = diagram();
    sc.steps[0].message.edge = "nope";
    sc.steps[0].marks = { ghost: "focus" };
    sc.steps[0].hidden = ["ghost"];
    expect(validateScenario(sc).join("\n")).toMatch(/unknown id "ghost"[\s\S]*unknown node "ghost"[\s\S]*message "edge"/);
  });

  it("catches bad marks, positions, empty captions and bad line numbers", () => {
    const sc = diagram();
    sc.nodes[0].x = 140;
    sc.steps[0].caption = " ";
    sc.steps[0].line = 0;
    sc.steps[0].marks = { a: "red" };
    const text = validateScenario(sc).join("\n");
    expect(text).toMatch(/"x" and "y"/);
    expect(text).toMatch(/caption/);
    expect(text).toMatch(/"line"/);
    expect(text).toMatch(/must be one of focus/);
  });

  it("catches edges between unknown nodes and duplicate ids", () => {
    const sc = diagram();
    sc.edges.push({ id: "a", from: "a", to: "zzz", kind: "uses" });
    const text = validateScenario(sc).join("\n");
    expect(text).toMatch(/"to" must be a node id/);
    expect(text).toMatch(/unique across nodes and edges/);
  });

  it("checks array scenarios keep the same item ids in every step", () => {
    const items = [{ id: "a", value: 1 }, { id: "b", value: 2 }];
    const ok = { kind: "array", steps: [{ caption: "Start.", items }, { caption: "Swap.", items: [items[1], items[0]], pointers: [{ label: "i", index: 1 }] }] };
    expect(validateScenario(ok)).toEqual([]);
    const bad = { kind: "array", steps: [{ caption: "Start.", items }, { caption: "Oops.", items: [{ id: "a", value: 1 }, { id: "z", value: 2 }] }] };
    expect(validateScenario(bad).join("\n")).toMatch(/does not exist in steps\[0\]/);
  });

  it("checks bubble view and bucket scenarios", () => {
    const items = [{ id: "a", value: 1 }, { id: "b", value: 2 }];
    expect(validateScenario({ kind: "array", view: "bubbles", steps: [{ caption: "Start.", items }] })).toEqual([]);
    expect(validateScenario({ kind: "array", view: "blobs", steps: [{ caption: "Start.", items }] }).join("\n")).toMatch(/"view"/);

    const step = (input, first, second) => ({
      caption: "Move.",
      input,
      buckets: [{ label: "0-4", items: first }, { label: "5-9", items: second }],
      output: [],
    });
    const ok = { kind: "buckets", steps: [step(items, [], []), step([items[1]], [items[0]], [])] };
    expect(validateScenario(ok)).toEqual([]);
    const lost = { kind: "buckets", steps: [step(items, [], []), step([items[1]], [], [])] };
    expect(validateScenario(lost).join("\n")).toMatch(/exactly one place/);
    const twice = { kind: "buckets", steps: [step(items, [], []), step(items, [items[0]], [])] };
    expect(validateScenario(twice).join("\n")).toMatch(/appears twice|exactly one place/);
  });

  it("checks stack and queue scenarios keep every item in exactly one place", () => {
    const [a, b] = [{ id: "a", label: "A" }, { id: "b", label: "B" }];
    const step = (waiting, items, done, extra = {}) => ({ caption: "Move.", waiting, items, done, ...extra });
    for (const kind of ["stack", "queue"]) {
      const ok = { kind, steps: [step([a, b], [], []), step([b], [a], [], { marks: { a: "change" } }), step([], [a, b], [])] };
      expect(validateScenario(ok), kind).toEqual([]);
      const lost = { kind, steps: [step([a, b], [], []), step([b], [], [])] };
      expect(validateScenario(lost).join("\n"), kind).toMatch(/exactly one place/);
      const twice = { kind, steps: [step([a, b], [], []), step([a, b], [a], [])] };
      expect(validateScenario(twice).join("\n"), kind).toMatch(/appears twice|exactly one place/);
      const stranger = { kind, steps: [step([a], [], []), step([], [{ id: "z", label: "Z" }], [])] };
      expect(validateScenario(stranger).join("\n"), kind).toMatch(/does not exist in steps\[0\]/);
      const noLabel = { kind, steps: [step([{ id: "a", value: 1 }], [], [])] };
      expect(validateScenario(noLabel).join("\n"), kind).toMatch(/"label"/);
      const badMark = { kind, steps: [step([a], [], [], { marks: { ghost: "focus", a: "red" } })] };
      expect(validateScenario(badMark).join("\n"), kind).toMatch(/unknown item "ghost"[\s\S]*must be one of focus/);
      const missing = { kind, steps: [{ caption: "Oops.", items: [a] }] };
      expect(validateScenario(missing).join("\n"), kind).toMatch(/"waiting", "items" and "done" must all be arrays/);
    }
  });

  it("rejects non-objects and empty step lists", () => {
    expect(validateScenario(null)).toHaveLength(1);
    expect(validateScenario({ kind: "diagram", steps: [] }).join("\n")).toMatch(/non-empty/);
  });
});
