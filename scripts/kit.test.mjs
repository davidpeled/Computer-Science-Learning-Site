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
import {
  TREE_BINARY_LABEL_MAX,
  TREE_BINARY_MAX_NODES,
  TREE_LABEL_MAX,
  TREE_MAX_LEAVES,
  TREE_MAX_NODES,
} from "../libs/visualization/src/tree/tree-layout";
import { GRAPH_LABEL_MAX, GRAPH_MAX_EDGES, GRAPH_MAX_NODES, GRAPH_X_MAX, GRAPH_X_MIN, GRAPH_Y_MAX, GRAPH_Y_MIN } from "../libs/visualization/src/graph/graph-layout";
import {
  GROWTH_CELL_LABEL_MAX,
  GROWTH_CURVE_LABEL_MAX,
  GROWTH_FNS,
  GROWTH_MAX_CELLS,
  GROWTH_MAX_COLS,
  GROWTH_MAX_CURVES,
  GROWTH_MAX_POINTS,
} from "../libs/fields/complexity/shared/src/visuals/growth-layout";
import {
  CLASS_MAP_CLASSES,
  CLASS_MAP_LABEL_MAX,
  CLASS_MAP_MAX_ARROWS,
  CLASS_MAP_REGIONS,
  classMapCapacity,
} from "../libs/fields/complexity/shared/src/visuals/class-map-layout";
import {
  AUTOMATON_BADGE_MAX,
  AUTOMATON_CELL_MAX,
  AUTOMATON_CHART_CELL_MAX,
  AUTOMATON_CHART_MAX,
  AUTOMATON_GROUP_LABEL_MAX,
  AUTOMATON_MAX_BEND,
  AUTOMATON_MAX_STATES,
  AUTOMATON_MAX_TRANSITIONS,
  AUTOMATON_STACK_MAX,
  AUTOMATON_STATE_LABEL_MAX,
  AUTOMATON_SYMBOL_LABEL_MAX,
  AUTOMATON_TAPE_MAX,
  AUTOMATON_X_MAX,
  AUTOMATON_X_MIN,
  AUTOMATON_Y_MAX,
  AUTOMATON_Y_MIN,
} from "../libs/fields/automata/shared/src/visuals/automaton-layout";
import { TRUTH_CELL_MAX, TRUTH_LABEL_MAX, TRUTH_MAX_COLUMNS, TRUTH_MAX_ROWS, TRUTH_NOTE_MAX } from "../libs/fields/logic/shared/src/visuals/truth-table-layout";
import {
  TRACE_ACTION_MAX,
  TRACE_CELL_MAX,
  TRACE_GROUP_MAX,
  TRACE_HEAD_MAX,
  TRACE_LABEL_MAX,
  TRACE_LINE_MAX,
  TRACE_MAX_COLUMNS,
  TRACE_MAX_ROWS,
  TRACE_NOTE_MAX,
  TRACE_OUTPUT_MAX,
  TRACE_STACK_MAX,
  TRACE_SYMBOL_MAX,
  TRACE_TAPE_MAX,
} from "../libs/fields/compilation/shared/src/visuals/trace-layout";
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
    const css = tokensToPlainCss(readFileSync(join(ROOT, "libs/design-system/src/tokens/tokens.css"), "utf8"));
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
    expect(template.match(/function treeLayout\(/g)).toHaveLength(1);
    expect(template.match(/function treeEdgeMark\(/g)).toHaveLength(1);
    expect(template.match(/function graphLayout\(/g)).toHaveLength(1);
    expect(template.match(/function growthLayout\(/g)).toHaveLength(1);
    expect(template.match(/function classMapLayout\(/g)).toHaveLength(1);
    expect(template.match(/function automatonLayout\(/g)).toHaveLength(1);
    expect(template.match(/function truthCellText\(/g)).toHaveLength(1);
    expect(template.match(/function traceCellKey\(/g)).toHaveLength(1);
    expect(template.match(/function bubbleWidthPercent\(/g)).toHaveLength(1);
    expect(readFileSync(join(ROOT, "tools/visualizer-kit/kit.js"), "utf8"), "kit.js must not carry its own bubble sizes").not.toMatch(/BUBBLE_(MIN|MAX)\b|BUBBLE_LIFT_REM\s*=/);
    expect(template, "export keywords must be stripped").not.toMatch(/^\s*export\b/m);
  });

  it("inlines geometry files that cannot collide: no imports, and no top-level name defined twice", () => {
    const owner = new Map();
    for (const file of GEOMETRY_FILES) {
      const source = readFileSync(join(ROOT, file), "utf8");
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
      // A recap deck carries one scenario per visualizer (id="scenario-flow", "scenario-1", ...), a plain page exactly one.
      const scenarios = [...html.matchAll(/<script type="application\/json" id="scenario[\w-]*">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      expect(scenarios.length, `${name} has no scenario`).toBeGreaterThan(0);
      for (const scenario of scenarios) expect(validateScenario(JSON.parse(scenario)), name).toEqual([]);
      for (const [, id] of html.matchAll(/data-scenario="([^"]+)"/g)) expect(html, `${name}: data-scenario="${id}" has no matching script`).toContain(`id="${id}"`);
      for (const [, id] of html.matchAll(/data-code="#([^"]+)"/g)) expect(html, `${name}: data-code="#${id}" has no matching code block`).toContain(`id="${id}"`);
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
    expect(validateScenario(sc).join("\n")).toMatch(/unknown id "ghost"[\s\S]*unknown node or edge "ghost"[\s\S]*message "edge"/);
  });

  it("lets a diagram step hide an edge on its own", () => {
    const sc = diagram();
    delete sc.steps[0].message;
    sc.steps[0].hidden = [sc.edges[0].id];
    expect(validateScenario(sc)).toEqual([]);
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

  it("checks tree scenarios: one root, one parent per node, and everything connected", () => {
    const node = (id, children = [], label = id.toUpperCase()) => ({ id, label, children });
    const steps = [{ caption: "Look.", marks: { a: "focus" }, hidden: ["c"], badges: { a: "3" } }];
    const ok = { kind: "tree", nodes: [node("a", ["b", "c"]), node("b"), node("c")], steps };
    expect(validateScenario(ok)).toEqual([]);

    const twoParents = { kind: "tree", nodes: [node("a", ["b", "c"]), node("b", ["c"]), node("c")], steps };
    expect(validateScenario(twoParents).join("\n")).toMatch(/already has the parent "a"/);
    const loose = { kind: "tree", nodes: [node("a", ["b"]), node("b"), node("c")], steps };
    expect(validateScenario(loose).join("\n")).toMatch(/node "c" is not connected to the root/);
    const loop = { kind: "tree", nodes: [node("a", ["b"]), node("b", ["a"])], steps };
    expect(validateScenario(loop).join("\n")).toMatch(/root, so no node may list it/);
    const unknown = { kind: "tree", nodes: [node("a", ["zzz"])], steps };
    expect(validateScenario(unknown).join("\n")).toMatch(/"zzz" is not a node id/);
    const noList = { kind: "tree", nodes: [{ id: "a", label: "A" }], steps };
    expect(validateScenario(noList).join("\n")).toMatch(/"children" must be an array/);
  });

  it("checks binary trees allow two sides with null for an empty one, and general trees do not", () => {
    const node = (id, children = []) => ({ id, label: id.toUpperCase(), children });
    const steps = [{ caption: "Look." }];
    const ok = { kind: "binary-tree", nodes: [node("a", [null, "b"]), node("b")], steps };
    expect(validateScenario(ok)).toEqual([]);
    const three = { kind: "binary-tree", nodes: [node("a", ["b", "c", "d"]), node("b"), node("c"), node("d")], steps };
    expect(validateScenario(three).join("\n")).toMatch(/at most two children/);
    const gap = { kind: "tree", nodes: [node("a", [null, "b"]), node("b")], steps };
    expect(validateScenario(gap).join("\n")).toMatch(/null is only for "binary-tree"/);
  });

  it("checks tree steps: known ids, valid marks, short badges, and a strip for visited nodes", () => {
    const base = () => ({ kind: "binary-tree", nodes: [{ id: "a", label: "A", children: [] }], steps: [{ caption: "Look." }] });
    const step = (extra) => ({ ...base(), steps: [{ caption: "Look.", ...extra }] });
    expect(validateScenario({ ...step({ visited: ["a"] }), strip: "Visited" })).toEqual([]);
    expect(validateScenario(step({ visited: ["a"] })).join("\n")).toMatch(/needs a top-level "strip"/);
    expect(validateScenario({ ...step({ visited: ["a", "a"] }), strip: "Visited" }).join("\n")).toMatch(/twice/);
    const text = validateScenario(step({ marks: { ghost: "focus", a: "red" }, hidden: ["ghost"], visited: ["ghost"], badges: { a: "far too long", ghost: "1" } })).join("\n");
    expect(text).toMatch(/unknown node "ghost"[\s\S]*must be one of focus/);
    expect(text).toMatch(/hidden refers to unknown node/);
    expect(text).toMatch(/badge for "a" must be 1 to 8/);
  });

  it("checks per-step tree labels: known ids, and no longer than a node label may be", () => {
    const page = (labels) => ({ kind: "binary-tree", nodes: [{ id: "a", label: "A", children: [] }], steps: [{ caption: "Swap.", labels }] });
    expect(validateScenario(page({ a: "42" }))).toEqual([]);
    const text = validateScenario(page({ a: "1234", ghost: "1" })).join("\n");
    expect(text).toMatch(/labels refers to unknown node "ghost"/);
    expect(text).toMatch(/label for "a" must be 1 to 3/);
    expect(validateScenario(page(["a"])).join("\n")).toMatch(/"labels" must be an object/);
  });

  it("limits a tree page to what the layout can draw, with the same numbers as the site's tree-layout.ts", () => {
    const chain = (count, binary) =>
      Array.from({ length: count }, (_, i) => ({ id: `n${i}`, label: "N", children: i + 1 < count ? [binary ? `n${i + 1}` : `n${i + 1}`] : [] }));
    const steps = [{ caption: "Look." }];
    expect(validateScenario({ kind: "binary-tree", nodes: chain(TREE_BINARY_MAX_NODES, true), steps })).toEqual([]);
    expect(validateScenario({ kind: "binary-tree", nodes: chain(TREE_BINARY_MAX_NODES + 1, true), steps }).join("\n")).toContain(`${TREE_BINARY_MAX_NODES} nodes`);
    expect(validateScenario({ kind: "tree", nodes: chain(TREE_MAX_NODES, false), steps })).toEqual([]);
    expect(validateScenario({ kind: "tree", nodes: chain(TREE_MAX_NODES + 1, false), steps }).join("\n")).toContain(`${TREE_MAX_NODES} nodes`);

    const wide = (leaves) => [{ id: "r", label: "R", children: Array.from({ length: leaves }, (_, i) => `l${i}`) }, ...Array.from({ length: leaves }, (_, i) => ({ id: `l${i}`, label: "L", children: [] }))];
    expect(validateScenario({ kind: "tree", nodes: wide(TREE_MAX_LEAVES), steps })).toEqual([]);
    expect(validateScenario({ kind: "tree", nodes: wide(TREE_MAX_LEAVES + 1), steps }).join("\n")).toContain(`${TREE_MAX_LEAVES} leaves at most`);

    const label = (kind, length) => validateScenario({ kind, nodes: [{ id: "a", label: "x".repeat(length), children: [] }], steps });
    expect(label("tree", TREE_LABEL_MAX)).toEqual([]);
    expect(label("tree", TREE_LABEL_MAX + 1).join("\n")).toContain(`1 to ${TREE_LABEL_MAX} characters`);
    expect(label("binary-tree", TREE_BINARY_LABEL_MAX)).toEqual([]);
    expect(label("binary-tree", TREE_BINARY_LABEL_MAX + 1).join("\n")).toContain(`1 to ${TREE_BINARY_LABEL_MAX} characters`);
  });

  it("checks graph scenarios: placed nodes, real edges, known marks, and the same limits as the site's graph-layout.ts", () => {
    const node = (id, x = 20, label = id.toUpperCase()) => ({ id, label, x, y: 50 });
    const steps = [{ caption: "Look.", marks: { a: "focus" }, edgeMarks: { "a-b": "change" }, badges: { a: "0" }, visited: ["a"] }];
    const ok = { kind: "graph", strip: "Final", nodes: [node("a"), node("b", 60)], edges: [{ from: "a", to: "b", weight: 4 }], steps };
    expect(validateScenario(ok)).toEqual([]);
    expect(validateScenario({ ...ok, edges: [{ from: "a", to: "b" }] })).toEqual([]); // an unweighted graph

    const bad = (patch) => validateScenario({ ...ok, ...patch }).join("\n");
    expect(bad({ edges: [{ from: "a", to: "zzz", weight: 1 }] })).toMatch(/node that does not exist/);
    expect(bad({ edges: [{ from: "a", to: "b", weight: 1 }, { from: "b", to: "a", weight: 1 }] })).toMatch(/listed twice/);
    expect(bad({ edges: [{ from: "a", to: "b", weight: -1 }] })).toMatch(/"weight" must be a number/);
    expect(bad({ nodes: [node("a"), { id: "b", label: "B" }] })).toMatch(/"x" must be 8 to 92/);
    expect(bad({ steps: [{ caption: "Look.", edgeMarks: { "b-a": "focus" } }] })).toMatch(/unknown edge "b-a"/);
    expect(bad({ steps: [{ caption: "Look.", visited: ["a"] }], strip: undefined })).toMatch(/needs a top-level "strip"/);
    expect(bad({ steps: [{ caption: "Look.", marks: { ghost: "red" } }] })).toMatch(/unknown node "ghost"/);

    const many = (count) => Array.from({ length: count }, (_, i) => node(`n${i}`, 10 + i));
    expect(validateScenario({ ...ok, nodes: many(GRAPH_MAX_NODES), edges: [], steps: [{ caption: "Look." }], strip: undefined })).toEqual([]);
    expect(validateScenario({ ...ok, nodes: many(GRAPH_MAX_NODES + 1), edges: [], steps: [{ caption: "Look." }] }).join("\n")).toContain(`${GRAPH_MAX_NODES} nodes`);
    const loose = (count) => ({ ...ok, nodes: many(GRAPH_MAX_NODES), edges: Array.from({ length: count }, (_, i) => ({ from: `n${i % 4}`, to: `n${4 + (i % 4)}`, weight: i })), steps: [{ caption: "Look." }], strip: undefined });
    expect(validateScenario(loose(GRAPH_MAX_EDGES)).join("\n")).not.toContain("edges at most");
    expect(validateScenario(loose(GRAPH_MAX_EDGES + 1)).join("\n")).toContain(`${GRAPH_MAX_EDGES} edges at most`);
    const at = (x, y) => validateScenario({ ...ok, nodes: [{ id: "a", label: "A", x, y }, node("b", 60)] });
    expect(at(GRAPH_X_MIN, GRAPH_Y_MIN)).toEqual([]);
    expect(at(GRAPH_X_MAX, GRAPH_Y_MAX)).toEqual([]);
    for (const [x, y] of [[GRAPH_X_MIN - 1, 50], [GRAPH_X_MAX + 1, 50], [50, GRAPH_Y_MIN - 1], [50, GRAPH_Y_MAX + 1]]) expect(at(x, y).join("\n")).toMatch(/"x" must be/);
    const label = (length) => validateScenario({ ...ok, nodes: [node("a", 20, "x".repeat(length)), node("b", 60)] });
    expect(label(GRAPH_LABEL_MAX)).toEqual([]);
    expect(label(GRAPH_LABEL_MAX + 1).join("\n")).toContain(`1 to ${GRAPH_LABEL_MAX} characters`);
  });

  it("checks growth scenarios: a chart of known functions, points and grids, with the same limits as the site's growth-layout.ts", () => {
    const curve = (id, fn = "n", label = id) => ({ id, label, terms: [{ fn, coef: 1 }] });
    const chart = { xLabel: "n", yLabel: "steps", xMax: 16, yMax: 64, curves: [curve("lin"), curve("sq", "n^2")] };
    const step = (extra = {}) => ({ caption: "Run it.", line: 2, ...extra });
    const ok = { kind: "growth", chart, steps: [step({ points: [{ id: "p", n: 4, cost: 16 }], marks: { sq: "accent", p: "focus" }, hidden: ["lin"], threshold: { n: 8, label: "n₀ = 8" }, grid: { title: "n = 4: 16 steps", cols: 4, cells: [{}, { label: "ab", mark: "settled" }] } })] };
    expect(validateScenario(ok)).toEqual([]);
    const errors = (sc) => validateScenario(sc).join("\n");

    expect(errors({ ...ok, chart: { ...chart, curves: [curve("x", "n^4")] } })).toContain('"fn" must be one of');
    expect(errors({ ...ok, chart: { ...chart, xMax: 0 } })).toContain("chart.xMax");
    expect(errors({ ...ok, chart: { ...chart, curves: [curve("a"), curve("a")] } })).toContain("duplicate id");
    expect(errors({ ...ok, steps: [step({ marks: { ghost: "focus" } })] })).toContain('unknown curve or point "ghost"');
    expect(errors({ ...ok, steps: [step({ hidden: ["ghost"] })] })).toContain('unknown curve or point "ghost"');
    expect(errors({ ...ok, steps: [step({ points: [{ id: "p", n: 20, cost: 1 }] })] })).toContain('"n" must be a number from 0 to chart.xMax');
    expect(errors({ ...ok, steps: [step({ points: [{ id: "lin", n: 2, cost: 1 }] })] })).toContain("unique across curves and points");
    expect(errors({ ...ok, steps: [step({ threshold: { n: 4 } })] })).toContain("threshold.label");
    expect(errors({ ...ok, steps: [step({ grid: { title: "t", cells: [{ mark: "bold" }] } })] })).toContain('"mark" must be one of');

    // The function names and the limits are the site's own.
    expect(errors({ ...ok, chart: { ...chart, curves: GROWTH_FNS.map((fn, i) => curve(`c${i}`, fn, "c")) }, steps: [step()] })).toBe("");
    const curves = (count) => ({ ...ok, chart: { ...chart, curves: Array.from({ length: count }, (_, i) => curve(`c${i}`)) }, steps: [step()] });
    expect(errors(curves(GROWTH_MAX_CURVES))).toBe("");
    expect(errors(curves(GROWTH_MAX_CURVES + 1))).toContain(`${GROWTH_MAX_CURVES} curves at most`);
    const points = (count) => ({ ...ok, steps: [step({ points: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, n: 1, cost: 1 })) })] });
    expect(errors(points(GROWTH_MAX_POINTS))).toBe("");
    expect(errors(points(GROWTH_MAX_POINTS + 1))).toContain(`${GROWTH_MAX_POINTS} points at most`);
    const grid = (g) => ({ ...ok, steps: [step({ grid: { title: "t", ...g } })] });
    expect(errors(grid({ cells: Array.from({ length: GROWTH_MAX_CELLS }, () => ({})) }))).toBe("");
    expect(errors(grid({ cells: Array.from({ length: GROWTH_MAX_CELLS + 1 }, () => ({})) }))).toContain(`${GROWTH_MAX_CELLS} cells at most`);
    expect(errors(grid({ cols: GROWTH_MAX_COLS, cells: [] }))).toBe("");
    expect(errors(grid({ cols: GROWTH_MAX_COLS + 1, cells: [] }))).toContain(`1 to ${GROWTH_MAX_COLS}`);
    expect(errors(grid({ cells: [{ label: "x".repeat(GROWTH_CELL_LABEL_MAX) }] }))).toBe("");
    expect(errors(grid({ cells: [{ label: "x".repeat(GROWTH_CELL_LABEL_MAX + 1) }] }))).toContain(`1 to ${GROWTH_CELL_LABEL_MAX} characters`);
    expect(errors({ ...ok, chart: { ...chart, curves: [curve("a", "n", "x".repeat(GROWTH_CURVE_LABEL_MAX))] }, steps: [step()] })).toBe("");
    expect(errors({ ...ok, chart: { ...chart, curves: [curve("a", "n", "x".repeat(GROWTH_CURVE_LABEL_MAX + 1))] } })).toContain(`1 to ${GROWTH_CURVE_LABEL_MAX} characters`);
  });

  it("checks classes scenarios: known classes and regions, room in each region and the same limits as the site's class-map-layout.ts", () => {
    const step = (extra = {}) => ({ caption: "Place it.", ...extra });
    const problems = [
      { id: "sat", label: "SAT", region: "npc" },
      { id: "mine", label: "Shifts", region: "npc" },
    ];
    const ok = { kind: "classes", problems, steps: [step({ marks: { np: "accent", mine: "change" }, hidden: ["expspace"], arrows: [{ from: "sat", to: "mine", mark: "change" }] })] };
    expect(validateScenario(ok)).toEqual([]);
    const errors = (sc) => validateScenario(sc).join("\n");

    expect(errors({ ...ok, problems: [{ id: "x", label: "X", region: "middle" }] })).toContain('"region" must be one of');
    expect(errors({ ...ok, problems: [...problems, { id: "np", label: "NP", region: "np" }] })).toContain("duplicate id");
    expect(errors({ ...ok, steps: [step({ marks: { ghost: "focus" } })] })).toContain('unknown class or problem "ghost"');
    expect(errors({ ...ok, steps: [step({ hidden: ["ghost"] })] })).toContain('unknown class or problem "ghost"');
    expect(errors({ ...ok, steps: [step({ arrows: [{ from: "sat", to: "np" }] })] })).toContain("must be problem ids");
    expect(errors({ ...ok, steps: [step({ arrows: [{ from: "sat", to: "sat" }] })] })).toContain("its own problem");

    // The class ids, regions and limits are the site's own.
    expect(errors({ ...ok, steps: [step({ marks: Object.fromEntries(CLASS_MAP_CLASSES.map((id) => [id, "dim"])) })] })).toBe("");
    for (const region of CLASS_MAP_REGIONS) {
      const fill = (count) => ({ ...ok, problems: Array.from({ length: count }, (_, i) => ({ id: `p${i}`, label: "P", region })), steps: [step()] });
      expect(errors(fill(classMapCapacity(region))), region).toBe("");
      expect(errors(fill(classMapCapacity(region) + 1)), region).toContain(`room for ${classMapCapacity(region)} problems`);
    }
    expect(errors({ ...ok, problems: [{ id: "a", label: "x".repeat(CLASS_MAP_LABEL_MAX), region: "p" }], steps: [step()] })).toBe("");
    expect(errors({ ...ok, problems: [{ id: "a", label: "x".repeat(CLASS_MAP_LABEL_MAX + 1), region: "p" }], steps: [step()] })).toContain(`1 to ${CLASS_MAP_LABEL_MAX} characters`);
    const arrows = (count) => ({ ...ok, steps: [step({ arrows: Array.from({ length: count }, () => ({ from: "sat", to: "mine" })) })] });
    expect(errors(arrows(CLASS_MAP_MAX_ARROWS))).toBe("");
    expect(errors(arrows(CLASS_MAP_MAX_ARROWS + 1))).toContain(`${CLASS_MAP_MAX_ARROWS} arrows at most`);
  });

  it("checks automaton scenarios: placed states, real arrows, a tape that fits, and the same limits as the site's automaton-layout.ts", () => {
    const state = (id, x = 20, extra = {}) => ({ id, label: id, x, y: 50, ...extra });
    const tape = { label: "Input", cells: ["a", "b"], head: 1, marks: { 0: "focus" }, groups: [{ from: 0, to: 1, label: "y", mark: "focus" }] };
    const steps = [{ caption: "Read a.", marks: { q0: "focus" }, edgeMarks: { "q0>q1": "focus" }, hidden: ["q1>q1"], badges: { q0: "{q0,q1}" }, tape, result: { accepted: true, text: "In L" } }];
    const ok = {
      kind: "automaton",
      states: [state("q0", 20, { start: true }), state("q1", 60, { accept: true, badge: "above" })],
      transitions: [{ from: "q0", to: "q1", label: "a" }, { from: "q1", to: "q1", label: "a, b", loop: "below" }, { from: "q1", to: "q0", label: "ε", bend: 10 }],
      steps,
    };
    expect(validateScenario(ok)).toEqual([]);
    const errors = (patch) => validateScenario({ ...ok, ...patch }).join("\n");
    const step = (extra) => ({ steps: [{ caption: "Look.", ...extra }] });

    expect(errors({ transitions: [{ from: "q0", to: "zzz", label: "a" }] })).toMatch(/state that does not exist/);
    expect(errors({ transitions: [{ from: "q0", to: "q1", label: "a" }, { from: "q0", to: "q1", label: "b" }] })).toMatch(/listed twice/);
    expect(errors({ transitions: [{ from: "q0", to: "q1", label: "a", loop: "above" }] })).toMatch(/"loop" is only for/);
    expect(errors(step({ edgeMarks: { "q1>q0x": "focus" } }))).toMatch(/unknown transition "q1>q0x"/);
    expect(errors(step({ hidden: ["ghost"] }))).toMatch(/not a state or a transition/);
    expect(errors(step({ marks: { ghost: "focus" } }))).toMatch(/unknown state "ghost"/);
    expect(errors(step({ tape: { cells: ["a"], head: 3 } }))).toMatch(/"head" must be/);
    expect(errors(step({ tape: { cells: ["a"], groups: [{ from: 0, to: 2, label: "y" }] } }))).toMatch(/tape group 0 must cover/);
    expect(errors(step({ result: { text: "Yes" } }))).toMatch(/"result" must be/);
    expect(errors({ states: [], transitions: [], ...step({}) })).toMatch(/must show a tape/);
    expect(errors({ states: [], transitions: [], ...step({ tape: { cells: [] } }) })).toBe("");

    // The limits are the site's own.
    const many = (count) => Array.from({ length: count }, (_, i) => state(`s${i}`, 20 + (i % 6) * 10));
    expect(errors({ states: many(AUTOMATON_MAX_STATES), transitions: [], steps: [{ caption: "Look." }] })).toBe("");
    expect(errors({ states: many(AUTOMATON_MAX_STATES + 1), transitions: [], steps: [{ caption: "Look." }] })).toContain(`${AUTOMATON_MAX_STATES} states at most`);
    const loops = (count) => ({ states: many(AUTOMATON_MAX_STATES), transitions: Array.from({ length: count }, (_, i) => ({ from: `s${i % AUTOMATON_MAX_STATES}`, to: `s${(i + 1 + Math.floor(i / AUTOMATON_MAX_STATES)) % AUTOMATON_MAX_STATES}`, label: "a" })), steps: [{ caption: "Look." }] });
    expect(errors(loops(AUTOMATON_MAX_TRANSITIONS))).toBe("");
    expect(errors(loops(AUTOMATON_MAX_TRANSITIONS + 1))).toContain(`${AUTOMATON_MAX_TRANSITIONS} transitions at most`);
    const at = (x, y) => errors({ states: [{ id: "a", label: "a", x, y }], transitions: [], steps: [{ caption: "Look." }] });
    expect(at(AUTOMATON_X_MIN, AUTOMATON_Y_MIN)).toBe("");
    expect(at(AUTOMATON_X_MAX, AUTOMATON_Y_MAX)).toBe("");
    for (const [x, y] of [[AUTOMATON_X_MIN - 1, 50], [AUTOMATON_X_MAX + 1, 50], [50, AUTOMATON_Y_MIN - 1], [50, AUTOMATON_Y_MAX + 1]]) expect(at(x, y)).toMatch(/"x" must be/);
    const label = (n) => errors({ states: [{ id: "a", label: "x".repeat(n), x: 50, y: 50 }], transitions: [], steps: [{ caption: "Look." }] });
    expect(label(AUTOMATON_STATE_LABEL_MAX)).toBe("");
    expect(label(AUTOMATON_STATE_LABEL_MAX + 1)).toContain(`1 to ${AUTOMATON_STATE_LABEL_MAX} characters`);
    const symbol = (n, bend) => errors({ transitions: [{ from: "q0", to: "q1", label: "x".repeat(n), bend }], steps: [{ caption: "Look." }] });
    expect(symbol(AUTOMATON_SYMBOL_LABEL_MAX, AUTOMATON_MAX_BEND)).toBe("");
    expect(symbol(AUTOMATON_SYMBOL_LABEL_MAX + 1)).toContain(`1 to ${AUTOMATON_SYMBOL_LABEL_MAX} characters`);
    expect(symbol(1, -AUTOMATON_MAX_BEND - 1)).toContain(`from -${AUTOMATON_MAX_BEND} to ${AUTOMATON_MAX_BEND}`);
    expect(errors(step({ badges: { q0: "x".repeat(AUTOMATON_BADGE_MAX) } }))).toBe("");
    expect(errors(step({ badges: { q0: "x".repeat(AUTOMATON_BADGE_MAX + 1) } }))).toContain(`1 to ${AUTOMATON_BADGE_MAX} characters`);
    const cells = (count, size = 1) => errors(step({ tape: { cells: Array.from({ length: count }, () => "x".repeat(size)) } }));
    expect(cells(AUTOMATON_TAPE_MAX, AUTOMATON_CELL_MAX)).toBe("");
    expect(cells(AUTOMATON_TAPE_MAX + 1)).toContain(`${AUTOMATON_TAPE_MAX} cells at most`);
    expect(cells(1, AUTOMATON_CELL_MAX + 1)).toContain(`1 to ${AUTOMATON_CELL_MAX} characters`);
    const group = (n) => errors(step({ tape: { cells: ["a"], groups: [{ from: 0, to: 0, label: "x".repeat(n) }] } }));
    expect(group(AUTOMATON_GROUP_LABEL_MAX)).toBe("");
    expect(group(AUTOMATON_GROUP_LABEL_MAX + 1)).toContain(`1 to ${AUTOMATON_GROUP_LABEL_MAX} characters`);
  });

  it("checks truth table scenarios: cells that fit, marks on real rows and columns, and the same limits as the site's truth-table-layout.ts", () => {
    const columns = [
      { id: "p", label: "p", input: true },
      { id: "q", label: "q", input: true },
      { id: "f0", label: "p → q" },
    ];
    const values = [
      [false, false, true],
      [false, true, true],
      [true, false, false],
      [true, true, null],
    ];
    const ok = {
      kind: "truth-table",
      columns,
      rows: 4,
      noteLabel: "Reads as",
      steps: [{ caption: "Row 3.", line: 2, values, rowMarks: { 2: "focus" }, cellMarks: { "2:f0": "change" }, columnMarks: { f0: "accent" }, hiddenRows: [3], notes: { 2: "¬p ∨ q" }, verdict: { holds: false, text: "Not a tautology" } }],
    };
    expect(validateScenario(ok)).toEqual([]);
    const errors = (patch, step = {}) => validateScenario({ ...ok, ...patch, steps: [{ caption: "Look.", values, ...step }] }).join("\n");

    expect(errors({}, { values: values.slice(1) })).toMatch(/must list all 4 rows/);
    expect(errors({}, { values: [...values.slice(1), [true]] })).toMatch(/row 3 must have 3 cells/);
    expect(errors({}, { values: [...values.slice(1), [true, true, 1]] })).toMatch(/must be true, false, null or a text/);
    expect(errors({}, { rowMarks: { 4: "focus" } })).toMatch(/row 4, which does not exist/);
    expect(errors({}, { cellMarks: { "0:zz": "focus" } })).toMatch(/not a cell/);
    expect(errors({}, { columnMarks: { zz: "focus" } })).toMatch(/unknown column "zz"/);
    expect(errors({}, { rowMarks: { 0: "bright" } })).toMatch(/must be one of/);
    expect(errors({ noteLabel: undefined }, { notes: { 0: "x" } })).toMatch(/need a "noteLabel"/);
    expect(errors({}, { verdict: { holds: "yes", text: "" } })).toMatch(/"verdict" must be/);
    expect(errors({ columns: [...columns, columns[0]] }, { values: values.map((row) => [...row, null]) })).toMatch(/duplicate id/);

    // The limits are the site's own.
    const wide = (count) => ({ columns: Array.from({ length: count }, (_, i) => ({ id: `c${i}`, label: "x".repeat(TRUTH_LABEL_MAX) })), rows: 1 });
    expect(errors(wide(TRUTH_MAX_COLUMNS), { values: [Array(TRUTH_MAX_COLUMNS).fill(true)] })).toBe("");
    expect(errors(wide(TRUTH_MAX_COLUMNS + 1), { values: [Array(TRUTH_MAX_COLUMNS + 1).fill(true)] })).toContain(`${TRUTH_MAX_COLUMNS} columns at most`);
    expect(errors({ columns: [{ id: "a", label: "x".repeat(TRUTH_LABEL_MAX + 1) }], rows: 1 }, { values: [[true]] })).toContain(`1 to ${TRUTH_LABEL_MAX} characters`);
    const tall = (count) => errors({ columns: [{ id: "a", label: "a" }], rows: count }, { values: Array.from({ length: count }, () => [true]) });
    expect(tall(TRUTH_MAX_ROWS)).toBe("");
    expect(tall(TRUTH_MAX_ROWS + 1)).toContain(`from 1 to ${TRUTH_MAX_ROWS}`);
    const cell = (n) => errors({ columns: [{ id: "a", label: "a" }], rows: 1 }, { values: [["x".repeat(n)]] });
    expect(cell(TRUTH_CELL_MAX)).toBe("");
    expect(cell(TRUTH_CELL_MAX + 1)).toContain(`at most ${TRUTH_CELL_MAX} characters`);
    expect(errors({}, { notes: { 0: "x".repeat(TRUTH_NOTE_MAX) } })).toBe("");
    expect(errors({}, { notes: { 0: "x".repeat(TRUTH_NOTE_MAX + 1) } })).toContain(`at most ${TRUTH_NOTE_MAX} characters`);
  });

  it("checks trace scenarios: declared parts in every step, marks on what exists, and the same limits as the site's trace-layout.ts", () => {
    const ok = {
      kind: "trace",
      stack: { label: "Stack" },
      input: { label: "Input" },
      table: { label: "Parse table", columns: [{ id: "id", label: "id" }, { id: "end", label: "$" }], rows: [{ id: "E", label: "E" }] },
      output: { label: "Productions" },
    };
    const step = (patch = {}) => ({
      caption: "Expand E.",
      line: 3,
      action: { text: "expand E → id", mark: "change" },
      stack: { cells: [{ text: "$" }, { text: "E", note: "top" }], marks: { 1: "focus" } },
      input: { cells: ["id", "$"], head: 0, marks: { 0: "focus" }, groups: [{ from: 0, to: 0, label: "id", mark: "settled" }] },
      table: { values: [["E → id", null]], cellMarks: { "E:id": "focus" }, rowMarks: { E: "focus" }, columnMarks: { id: "focus" } },
      output: { lines: ["E → id"], marks: { 0: "change" } },
      verdict: { holds: true, text: "Accepted" },
      ...patch,
    });
    expect(validateScenario({ ...ok, steps: [step()] })).toEqual([]);
    const errors = (patch, top = {}) => validateScenario({ ...ok, ...top, steps: [step(patch)] }).join("\n");

    expect(errors({ output: undefined })).toMatch(/every step must say what is in it/);
    expect(errors({}, { output: undefined })).toMatch(/top level declares none/);
    expect(validateScenario({ kind: "trace", steps: [{ caption: "Hi." }] }).join("\n")).toMatch(/at least one part/);
    expect(errors({ stack: { cells: [{ text: "$" }], marks: { 3: "focus" } } })).toMatch(/stack cell "3" does not exist/);
    expect(errors({ input: { cells: ["id"], head: 3 } })).toMatch(/"head" must be 0 to 1/);
    expect(errors({ input: { cells: ["id"], groups: [{ from: 0, to: 2, label: "id" }] } })).toMatch(/cover cells that exist/);
    expect(errors({ table: { values: [["a"]] } })).toMatch(/must have 2 cells/);
    expect(errors({ table: { values: [] } })).toMatch(/must list all 1 rows/);
    expect(errors({ table: { values: [["a", null]], cellMarks: { "X:id": "focus" } } })).toMatch(/does not exist/);
    expect(errors({ output: { lines: ["a"], marks: { 0: "bright" } } })).toMatch(/must be one of/);
    expect(errors({ verdict: { holds: "yes", text: "" } })).toMatch(/"verdict" must be/);
    expect(errors({}, { table: { ...ok.table, rows: [{ id: "E", label: "E" }, { id: "E", label: "E" }] } })).toMatch(/duplicate id/);

    // The limits are the site's own.
    const long = (n) => "x".repeat(n);
    expect(errors({ action: { text: long(TRACE_ACTION_MAX) } })).toBe("");
    expect(errors({ action: { text: long(TRACE_ACTION_MAX + 1) } })).toContain(`1 to ${TRACE_ACTION_MAX} characters`);
    expect(errors({ stack: { cells: Array.from({ length: TRACE_STACK_MAX }, () => ({ text: long(TRACE_SYMBOL_MAX), note: long(TRACE_NOTE_MAX) })) } })).toBe("");
    expect(errors({ stack: { cells: Array.from({ length: TRACE_STACK_MAX + 1 }, () => ({ text: "a" })) } })).toContain(`${TRACE_STACK_MAX} cells at most`);
    expect(errors({ stack: { cells: [{ text: long(TRACE_SYMBOL_MAX + 1) }] } })).toContain(`1 to ${TRACE_SYMBOL_MAX} characters`);
    expect(errors({ stack: { cells: [{ text: "a", note: long(TRACE_NOTE_MAX + 1) }] } })).toContain(`1 to ${TRACE_NOTE_MAX} characters`);
    expect(errors({ input: { cells: Array.from({ length: TRACE_TAPE_MAX + 1 }, () => "a") } })).toContain(`${TRACE_TAPE_MAX} cells at most`);
    expect(errors({ input: { cells: ["a"], groups: [{ from: 0, to: 0, label: long(TRACE_GROUP_MAX + 1) }] } })).toContain(`1 to ${TRACE_GROUP_MAX} characters`);
    expect(errors({ table: { values: [[long(TRACE_CELL_MAX), null]] } })).toBe("");
    expect(errors({ table: { values: [[long(TRACE_CELL_MAX + 1), null]] } })).toContain(`at most ${TRACE_CELL_MAX} characters`);
    expect(errors({ output: { lines: Array.from({ length: TRACE_OUTPUT_MAX }, () => long(TRACE_LINE_MAX)) } })).toBe("");
    expect(errors({ output: { lines: Array.from({ length: TRACE_OUTPUT_MAX + 1 }, () => "a") } })).toContain(`${TRACE_OUTPUT_MAX} lines at most`);
    expect(errors({ output: { lines: [long(TRACE_LINE_MAX + 1)] } })).toContain(`1 to ${TRACE_LINE_MAX} characters`);
    const wide = (columns, rows) => ({ table: { columns: Array.from({ length: columns }, (_, i) => ({ id: `c${i}`, label: long(TRACE_HEAD_MAX) })), rows: Array.from({ length: rows }, (_, i) => ({ id: `r${i}`, label: "r" })) } });
    const fill = (columns, rows) => ({ table: { values: Array.from({ length: rows }, () => Array(columns).fill(null)) } });
    expect(errors(fill(TRACE_MAX_COLUMNS, TRACE_MAX_ROWS), wide(TRACE_MAX_COLUMNS, TRACE_MAX_ROWS))).toBe("");
    expect(errors(fill(TRACE_MAX_COLUMNS + 1, 1), wide(TRACE_MAX_COLUMNS + 1, 1))).toContain(`1 to ${TRACE_MAX_COLUMNS} columns`);
    expect(errors(fill(1, TRACE_MAX_ROWS + 1), wide(1, TRACE_MAX_ROWS + 1))).toContain(`1 to ${TRACE_MAX_ROWS} rows`);
    expect(errors({}, { table: { ...ok.table, columns: [{ id: "id", label: long(TRACE_HEAD_MAX + 1) }, { id: "end", label: "$" }] } })).toContain(`1 to ${TRACE_HEAD_MAX} characters`);
    expect(errors({}, { output: { label: long(TRACE_LABEL_MAX + 1) } })).toContain(`1 to ${TRACE_LABEL_MAX} characters`);
    expect(errors({}, { output: { label: "Code", start: 100 } })).toBe("");
    expect(errors({}, { output: { label: "Code", start: 1.5 } })).toMatch(/"output.start" must be a whole number/);
  });

  it("checks a pushdown automaton's stack and a CYK chart, with the same limits as the site's automaton-layout.ts", () => {
    const ok = (step) => ({ kind: "automaton", states: [], transitions: [], steps: [{ caption: "Look.", ...step }] });
    const errors = (step) => validateScenario(ok(step)).join("\n");
    const word = (n) => Array.from({ length: n }, () => "a");
    const rows = (n, fill = null) => Array.from({ length: n }, (_, r) => Array.from({ length: n - r }, () => fill));

    // A stack: bottom first, short cells, marks on cells that exist.
    const stack = (cells, marks) => ({ tape: { cells: [] }, stack: { cells, marks } });
    expect(errors(stack(["$", "A"], { 1: "change" }))).toBe("");
    expect(errors(stack([]))).toBe("");
    expect(errors(stack(Array.from({ length: AUTOMATON_STACK_MAX }, () => "A")))).toBe("");
    expect(errors(stack(Array.from({ length: AUTOMATON_STACK_MAX + 1 }, () => "A")))).toContain(`${AUTOMATON_STACK_MAX} cells at most`);
    expect(errors(stack(["x".repeat(AUTOMATON_CELL_MAX + 1)]))).toContain(`1 to ${AUTOMATON_CELL_MAX} characters`);
    expect(errors(stack(["$"], { 1: "focus" }))).toMatch(/stack marks a cell 1/);
    expect(errors({ tape: { cells: [] }, stack: { top: "A" } })).toMatch(/"stack" must be/);

    // A chart: one row per length, the right number of cells, marks by "len:start".
    const chart = (n, extra = {}) => ({ chart: { word: word(n), rows: rows(n), ...extra } });
    expect(errors(chart(3, { rows: [["A", "B", ""], ["S", null], [null]], marks: { "2:1": "focus", "1:0": "accent" } }))).toBe("");
    expect(errors(chart(AUTOMATON_CHART_MAX))).toBe("");
    expect(errors(chart(AUTOMATON_CHART_MAX + 1))).toContain(`1 to ${AUTOMATON_CHART_MAX} symbols`);
    expect(errors(chart(2, { rows: [["A"]] }))).toMatch(/row 1 must have 2 cells/);
    expect(errors(chart(1, { rows: [["x".repeat(AUTOMATON_CHART_CELL_MAX)]] }))).toBe("");
    expect(errors(chart(1, { rows: [["x".repeat(AUTOMATON_CHART_CELL_MAX + 1)]] }))).toContain(`at most ${AUTOMATON_CHART_CELL_MAX} characters`);
    expect(errors(chart(2, { marks: { "2:1": "focus" } }))).toMatch(/marks a cell "2:1"/);
    expect(errors(chart(2, { rows: rows(3).slice(0, 2).map((r) => r.slice(1)).concat([[null]]) }))).toMatch(/2 rows at most/);
  });

  it("rejects non-objects and empty step lists", () => {
    expect(validateScenario(null)).toHaveLength(1);
    expect(validateScenario({ kind: "diagram", steps: [] }).join("\n")).toMatch(/non-empty/);
  });
});
