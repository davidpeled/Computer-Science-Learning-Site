# Architecture

This site is a pure client-side React app (Vite + React Router). There is no server, no API and no auth: `pnpm build` produces static files in `dist/` that any static host can serve.

The repo is an **Nx workspace** (source libs, no per-lib build): one app, a few shared libs, and for every field a shared lib, a field lib and **one lib per lesson**. Each is an Nx project with tags, so Nx knows what depends on what, runs only what a change affects, and ESLint (`@nx/enforce-module-boundaries`, see `eslint.config.js`) rejects imports that point the wrong way. Libs are plain TypeScript source resolved through `@cs/*` aliases in `tsconfig.base.json`; the single Vite app bundles them, so lessons stay lazy chunks.

```
apps/site/                         site (app): router, root layout, global CSS, site chrome and pages
apps/site-e2e/                     site-e2e: Playwright tests of the site's own pages (home, fields, not-found, prerendered heads) and a smoke run through every lesson
libs/
├── kernel/                        @cs/kernel          Shared domain language: Field, Category, Topic, Catalog
├── design-system/                 @cs/design-system   Tokens, primitives, typography, lesson blocks, code blocks
├── visualization/                 @cs/visualization   Field-agnostic engine: timeline model, playback, controls, code tracing
├── e2e-kit/                       @cs/e2e-kit         Playwright config and the shared lesson suite every e2e project uses
└── fields/
    ├── registry/                  @cs/fields          THE registry: a field exists if and only if it is listed here
    └── <field>/
        ├── shared/                @cs/<field>-shared  categories, frame types, renderers, components its lessons use
        ├── field/                 @cs/<field>         the manifest and the topic list (+ template/ for new lessons)
        ├── lessons/<slug>/        @cs/lesson-<slug>   one lesson: its timeline/scenario, its tests, its lesson body
        └── e2e/<slug>/            lesson-<slug>-e2e   that lesson's end-to-end tests (Playwright, against the production build)
scripts/                           tooling: scaffolding, kit build, and the tests that enforce the lesson ⇄ skill pairing
```

```
site ─▶ fields (registry) ─▶ <field> ─▶ lesson-<slug> ─▶ <field>-shared ─▶ visualization ─▶ design-system
                                  └──────────────┴────────────────┴──────────▶ kernel
```

| Project (tag) | May depend on | Must not depend on |
| --- | --- | --- |
| `kernel` (`type:kernel`) | nothing | any project |
| `design-system` (`type:design-system`) | nothing | any project |
| `visualization` (`type:visualization`) | design-system | kernel, fields, site |
| `<field>-shared` (`type:field-shared`) | kernel, design-system, visualization | lessons, the field lib, other fields |
| `lesson-<slug>` (`type:lesson`) | its own `<field>-shared`, kernel, design-system, visualization | **other lessons**, its field lib, other fields, the registry, site, react-router |
| `<field>` (`type:field`) | its lessons, its `<field>-shared`, kernel, design-system, visualization | other fields, the registry, site |
| `fields` (`type:registry`) | field libs, kernel, design-system, visualization | lessons, shared libs of a field, site |
| `site` (`type:app`) | everything | — |
| `site-e2e`, `lesson-<slug>-e2e` (`type:e2e`) | e2e-kit (they drive the built site in a browser) | any app or lib code |
| `e2e-kit` (`type:e2e-kit`) | nothing | any project |

A lesson is self-contained: it has its own code, scenario and tests, and can be edited or deleted (with its skill and its e2e project) without touching another lesson. Copy what you need, or move shared code up to its `<field>-shared` lib (export it from that lib's `index.ts`). A shared lib's tests may not use a lesson's timeline (that would point upward): put a test that renders a shared view with a lesson's data in that lesson.

Libs expose only their `src/index.ts` (the `@cs/*` alias). Deep imports across projects do not resolve and are lint errors.

**UI libraries** (Base UI, cmdk, motion) are imported only inside `design-system`, which wraps or re-exports them (`ModalDialog`, `Command`, `motion`). Outside it, ESLint rejects direct imports. Icons (`lucide-react`) and state (`zustand`) are allowed everywhere on purpose.

## Working with Nx

| I want to… | Run |
| --- | --- |
| Check what my change affects (typecheck, lint, test, build, only for affected projects) | `pnpm check` (`nx affected -t typecheck lint test build`, against `main`) |
| Check everything | `pnpm check:all` |
| Run one project's target | `pnpm exec nx run lesson-bubble-sort:test` (targets: `typecheck`, `lint`, `test`; the app also has `build`, `dev`, `preview`) |
| See the graph | `pnpm graph` |
| Run the end-to-end tests a change affects (what CI runs) | `pnpm e2e:affected`; all of them: `pnpm e2e`; one lesson: `pnpm exec nx e2e lesson-bubble-sort-e2e` |
| List what a file affects | `pnpm exec nx show projects --affected --files=<path>` |

A lesson change affects its own project, its e2e project, its field lib, the registry, the site, `site-e2e` and `tooling`, and nothing else. A design-system change affects nearly everything. Results are cached in `.nx/` (and across runs of identical inputs), so unchanged projects are skipped. Targets are defined once in `nx.json` (`targetDefaults`); a project's `project.json` only lists which of them it has.

The header menus come from the registry too (`apps/site/src/site/shell/nav-model.ts`): a field with at least one lesson gets a dropdown listing its categories ("types") and their lessons, with "Coming soon" for empty categories, and the same list appears in the mobile menu. The dropdown is a design-system `NavMenu` (Base UI NavigationMenu); no menu code changes when a field, category or lesson is added. The row has room for the first few fields; the others are listed under "More", and below `lg` the menu button replaces the row (`header-fit.ts` holds how many fit at each width).

The home page is self-contained (`apps/site/src/site/home/hero-*.ts*`) and does not depend on any field. Its hero buttons link to the first fields that have lessons.

## The content model (kernel)

- **Field**: a bounded context such as Algorithms. It has a slug, title, copy, a **hue** (0–360) and ordered categories and topics.
- **Category**: a group inside a field, such as Sorting. Its order is the reading order.
- **Topic**: one lesson. Its metadata loads with the app (for navigation and search). Its body is a lazily imported module (`load: () => import("./lesson")`), so each lesson is its own chunk.
- **Catalog** (`createCatalog`): validates everything (unique kebab-case slugs, topics point at real categories, hue in range) and answers lookups, prev/next, hrefs and search entries. A field with no visible topic shows "Coming soon". Each field lib's `src/topics.ts` has a `published` list and a `drafts` list. Drafts appear (marked "Draft") in `pnpm dev` only. Production builds drop the list and the lesson code behind it, so unfinished lessons are not shipped.

`defineCategories` → `createTopicFactory` give type inference: a topic cannot name a category its field does not have.

## The visualization model

Every lesson explains an idea as a **timeline**: an ordered list of steps, each holding a serializable **frame**, a plain-language **caption**, and optionally the **code line(s)** it maps to.

```
pure function (an algorithm, a scenario) ──createRecorder()──▶ Timeline<Frame>
Timeline ──▶ <VisualizerRoot> ──useCurrentStep()──▶ a renderer for Frame
```

- `visualization/` owns playback (play, pause, step, scrub, speed, keyboard), narration (`StepCaption`), code tracing (`CodeTrace`) and the **shared color language** (`VizMark`): `focus` (amber, looking at), `change` (coral, changing), `settled` (teal, done), `accent` (the field color), `dim`.
- Each field owns its **frame types** and **renderers**:
  - Algorithms: `ArrayFrame` → `ArrayBars` / `ArrayVisualizer` (bars, or bubbles with `view: "bubbles"`), and `BucketFrame` → `BucketView` / `BucketVisualizer` for sorts that spread items into containers
  - Diagram (shared by design patterns and software design, lives in `libs/visualization/src/diagram/`): `DiagramFrame` → `ParticipantDiagram` / `DiagramVisualizer`
  - Graph (shared by algorithms and data structures, lives in `libs/visualization/src/graph/`): `GraphShape` + `GraphFrame` → `GraphView` / `GraphVisualizer`, for graphs with or without costs on the edges (nodes are placed by the lesson; a step only changes marks, edge marks, badges and the strip)
  - Tree (shared by data structures and automata, lives in `libs/visualization/src/tree/`): `TreeShape` + `TreeFrame` → `TreeView` / `TreeVisualizer`, for trees and binary trees, syntax trees included (the shape is fixed per lesson, a step only changes marks, hidden nodes, visited nodes and badges)
  - Data structures: `LinearFrame` → `StackView` (pancakes) / `QueueView` (people in a line) / `LinearVisualizer`, for structures that hand items out in a fixed order
  - Complexity: `GrowthChart` + `GrowthFrame` → `GrowthView` / `GrowthVisualizer`, a chart of cost against input size (fixed curves built from the standard growth functions; a step only changes which curves show, their marks, the measured runs as dots and a threshold line) beside a `WorkGrid` with one cell per unit of work or memory in the current run; and `ClassMap` + `ClassMapFrame` → `ClassMapView` / `ClassMapVisualizer`, the complexity classes (P, NP, PSPACE, …) as fixed nested regions with problems placed in them as chips and reductions drawn as arrows (a step only changes which classes and problems show, their marks and the arrows)
  - Automaton (shared by automata, formal verification and concurrency, lives in `libs/visualization/src/automaton/`): `AutomatonShape` + `AutomatonFrame` → `AutomatonView` / `AutomatonVisualizer`, a state machine (states placed by the lesson, a double ring for accepting states, labeled arrows that bow apart or loop) above a tape with the reading head and named runs of cells (x, y, z); a step only changes marks, hidden states and arrows (so a construction can grow), badges, the tape and the verdict, which is always in words
  - Logic: `TruthTableShape` + `TruthTableFrame` → `TruthTableView` / `TruthTableVisualizer`, a table of truth values (input columns left of a rule, computed columns right of it, an optional column of notes, a verdict in words); the columns and row count are fixed per lesson, and a step only fills cells and changes row, cell and column marks. It draws truth tables, two formulas compared row by row, predicates checked element by element, formal proofs line by line (the formula in the note column) and relations computed round by round. Trees (a formula's evaluation, Kalmár's completeness argument, the compactness search, substitution) use the shared tree renderer, and structures that are graphs (models of a theory, reachability) the shared graph renderer
  - Trace (shared by compilation, formal verification and concurrency, lives in `libs/visualization/src/trace/`): `TraceShape` + `TraceFrame` → `TraceView` / `TraceVisualizer`, a pass traced the way a compiler textbook traces it: up to four parts fixed per lesson (a stack, horizontal or vertical; an input tape with a head and bracketed groups; a table with row, column and cell marks; numbered output lines), an action on top and a verdict in words. It draws lexers, LL(1) and LR parsers, FIRST and FOLLOW rounds, scopes, emitted three-address code and backpatching, the run-time stack, leaders, register descriptors and liveness rounds. Parse trees and typed expression trees use the shared tree renderer, and the compiler's phases and flow graphs the shared diagram renderer
  - Formal verification has no renderer of its own: states and moves use the automaton, proofs line by line and tables of facts use the trace, and derivations use the tree
  - Concurrency has no renderer of its own either: callers and shared values over time use the trace, who holds and waits for what uses the diagram, and every situation at once uses the automaton
- A renderer used by two or more fields gets promoted into `visualization/`.

## Design system

- **Tokens** (`libs/design-system/src/tokens/tokens.css`): colors (OKLCH, cool indigo neutrals), type scale, radii that encode hierarchy (control < panel < stage), layered translucent shadows, motion curves and durations. Tailwind's default palette is removed, so only tokens exist as color utilities.
- **Field accents**: `<FieldScope hue={field.hue}>` re-derives the whole accent family from one number. A new field never touches CSS.
- **Dark mode**: `[data-theme="dark"]` on `<html>`. The inline script in `apps/site/index.html` sets it before first paint. The `apps/site/src/site/shell/theme.tsx` store then keeps it in sync.
- **Motion rules**:
  - `ease-out` for things entering, `ease-in-out` for things moving on screen, `ease` for color changes. Never `ease-in`.
  - UI motion stays under 300ms. Explanatory visualizations can run longer and scale with playback speed.
  - Pressables scale to 0.97 on `:active`. Nothing animates from `scale(0)`.
  - Keyboard-triggered UI never animates. The ⌘K palette opens instantly.
  - Hover styles are gated to real pointers (`hover-capable:` variant).
  - `prefers-reduced-motion` turns visualization movement into instant state changes.
- **Links between pages**: content may not import react-router, so a lesson links to another page with `RouteLink` (unstyled) or `TextLink` (styled as a text link) from the design system. The site's root layout provides the router's `Link` once through `LinkProvider`, so links keep the base path and navigate without a reload.
- **Code highlighting**: Shiki, lazily loaded in the browser with the JavaScript regex engine. Each language is its own chunk.
- `/design-system` is a living reference page with every token, primitive and renderer on it.

## Extending

| I want to… | Do this |
| --- | --- |
| Add a lesson | `pnpm new:topic <field> <category> <slug> "<Title>"` (creates the `lesson-<slug>` Nx project, its `@cs/lesson-<slug>` alias, its visualizer skill: fill it in too, and its `lesson-<slug>-e2e` project), fill in the TODOs, then move it from `drafts` to `published` in the field lib's `src/topics.ts` |
| Add a category | Add an entry to `libs/fields/<field>/shared/src/categories.ts` |
| Add a field | `pnpm new:field <slug> "<Title>" <hue>` (creates `<slug>-shared` and `<slug>`, and registers it). Routes, nav, search and lint rules pick it up |
| Give a field its own visuals | Add `domain/<x>-frame.ts` and `visuals/<x>.tsx` in the field's `shared/src`, export them from its `index.ts`, and use them in its `field/template` |
| Add a primitive | Add it under `libs/design-system/src/`, export it from its `index.ts`, and show it on `/design-system` |
| Change the look | Edit tokens first. Components read tokens, so most restyles are token changes |

## Visualizer skills

Each lesson ships a skill (`plugins/cs-visualizers/skills/visualize-<topic-slug>/`) that lets an AI assistant visualize that concept in the developer's own code, as a standalone HTML page. The page uses a generated kit (`plugins/cs-visualizers/kit/`) built from `tools/visualizer-kit/` and the site's design tokens, so it looks like the site. A marketplace manifest at `.claude-plugin/marketplace.json` serves both Claude Code and Copilot CLI. `pnpm new:topic` creates the skill, and tests enforce the pairing. See [`VISUALIZER-SKILLS.md`](VISUALIZER-SKILLS.md).

## Quality gates

`pnpm check` runs `tsc`, ESLint (including the boundary rules), Vitest (catalog validation, search index, playback and recorder, frame helpers) and the site build, for the projects your change affects (`pnpm check:all` for all). The `tooling` project (`scripts/`) holds the skill tests (every lesson has a well-formed skill, no TODO once published, and the generated kit is current), the e2e pairing test (every lesson has its e2e project) and a scaffold test that copies the workspace to a temp folder, runs `new:field` and `new:topic`, then typechecks and lints the new projects, because the `template` folders are excluded from both. Run it before every commit.

## End-to-end tests

Playwright runs against the production build (`dist/`, served by `vite preview`), in light and dark mode. There is one e2e project per lesson, so a change runs only the suites it can break:

- **`lesson-<slug>-e2e`** (`libs/fields/<field>/e2e/<slug>`): its only dependency is `lesson-<slug>` (an `implicitDependency`), so it is affected when that lesson changes, or anything the lesson builds on (its `<field>-shared`, `visualization`, `design-system`, `kernel`, the e2e kit). Its `src/lesson.spec.ts` calls `describeLesson` from `@cs/e2e-kit` with what the page shows: the title, the section titles in order, and each player's label and number of steps. The shared suite checks the title and sections, runs axe on the page, then plays every player from its first step to its last one by one (each step must render a caption without errors), runs axe on the last step, and checks the arrow keys and Restart. Add checks of the lesson's own behavior after the call. A draft is not in the production build, so its suite is skipped until the topic is published.
- **`site-e2e`** (`apps/site-e2e`): home, field pages, the not-found page and prerendered heads with axe, plus a quick pass that opens every lesson a reader can reach. It depends on the site, so a site shell change runs it (and only it).

`pnpm new:topic` creates the lesson's e2e project, with the sections and players read from the new `lesson.tsx`. Keep the spec in step with the lesson. Delete the e2e project with its lesson; the `tooling` tests fail on a lesson without one, or one without a lesson. Every e2e project serves the build on its own port (see `lessonPort` in `libs/e2e-kit/src/config.ts`), so Nx runs several at once. CI runs `nx affected -t e2e`.
