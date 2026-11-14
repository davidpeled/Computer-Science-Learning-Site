# Architecture

This site is a pure client-side React app (Vite + React Router). There is no server, no API and no auth: `pnpm build` produces static files in `dist/` that any static host can serve.

The code is organised as domain-driven layers. Each layer may only depend on the layers below it, and ESLint enforces this (`eslint.config.js`).

```
src/
├── app/            Composition root: router, root layout, global CSS
├── site/           Site chrome and pages: header, search, home, field page, topic page
├── fields/         Bounded contexts, one folder per field of CS
│   ├── index.ts    THE registry: a field exists if and only if it is listed here
│   ├── algorithms/
│   └── design-patterns/
├── visualization/  Field-agnostic engine: timeline model, playback, controls, code tracing
├── design-system/  Tokens, primitives, typography, lesson blocks, code blocks
└── kernel/         Shared domain language: Field, Category, Topic, Catalog
```

```
app ─▶ site ─▶ fields/<x> ─▶ visualization ─▶ design-system
                       └──────────▶ kernel
```

| Layer | May import | Must not import |
| --- | --- | --- |
| `kernel` | nothing internal | anything under `@/` |
| `design-system` | itself | kernel, visualization, fields, site, app |
| `visualization` | design-system (public API) | kernel, fields, site, app |
| `fields/<x>` | kernel, design-system, visualization | other fields, the registry, site, app, react-router |

Inside a field, lessons are self-contained too: a lesson (`topics/<slug>/`) may not import another lesson of the same field (ESLint enforces it). Copy what you need, or move shared code up to the field or `visualization`.
| `site` | everything below it | app |
| `app` | everything | — |

Other modules import `@/design-system` and `@/visualization` only through their public `index.ts`, never through deep paths.

**UI libraries** (Base UI, cmdk, motion) are imported only inside `design-system/`, which wraps or re-exports them (`ModalDialog`, `Command`, `motion`). Outside it, ESLint rejects direct imports. Icons (`lucide-react`) and state (`zustand`) are allowed everywhere on purpose.

The header menus come from the registry too (`site/shell/nav-model.ts`): a field with at least one lesson gets a dropdown listing its categories ("types") and their lessons, with "Coming soon" for empty categories, and the same list appears in the mobile menu. The dropdown is a design-system `NavMenu` (Base UI NavigationMenu); no menu code changes when a field, category or lesson is added.

The home page is self-contained (`site/home/hero-*.ts*`) and does not depend on any field. Its hero buttons link to the first fields that have lessons.

## The content model (kernel)

- **Field**: a bounded context such as Algorithms. It has a slug, title, copy, a **hue** (0–360) and ordered categories and topics.
- **Category**: a group inside a field, such as Sorting. Its order is the reading order.
- **Topic**: one lesson. Its metadata loads with the app (for navigation and search). Its body is a lazily imported module (`load: () => import("./lesson")`), so each lesson is its own chunk.
- **Catalog** (`createCatalog`): validates everything (unique kebab-case slugs, topics point at real categories, hue in range) and answers lookups, prev/next, hrefs and search entries. A field with no visible topic shows "Coming soon". Each field's `topics/index.ts` has a `published` list and a `drafts` list. Drafts appear (marked "Draft") in `pnpm dev` only. Production builds drop the list and the lesson code behind it, so unfinished lessons are not shipped.

`defineCategories` → `createTopicFactory` give type inference: a topic cannot name a category its field does not have.

## The visualization model

Every lesson explains an idea as a **timeline**: an ordered list of steps, each holding a serializable **frame**, a plain-language **caption**, and optionally the **code line(s)** it maps to.

```
pure function (an algorithm, a scenario) ──createRecorder()──▶ Timeline<Frame>
Timeline ──▶ <VisualizerRoot> ──useCurrentStep()──▶ a renderer for Frame
```

- `visualization/` owns playback (play, pause, step, scrub, speed, keyboard), narration (`StepCaption`), code tracing (`CodeTrace`) and the **shared color language** (`VizMark`): `focus` (amber, looking at), `change` (coral, changing), `settled` (teal, done), `accent` (the field color), `dim`.
- Each field owns its **frame types** and **renderers**:
  - Algorithms: `ArrayFrame` → `ArrayBars` / `ArrayVisualizer` (bars, or bubbles with `view: "bubbles"`), and `BucketFrame` → `BucketView` / `BucketVisualizer` for sorts that spread items into containers, and `GraphShape` + `GraphFrame` → `GraphView` / `GraphVisualizer` for weighted graphs (nodes are placed by the lesson; a step only changes marks, edge marks, badges and the finished strip)
  - Diagram (shared by design patterns and software design, lives in `visualization/diagram/`): `DiagramFrame` → `ParticipantDiagram` / `DiagramVisualizer`
  - Data structures: `LinearFrame` → `StackView` (pancakes) / `QueueView` (people in a line) / `LinearVisualizer`, for structures that hand items out in a fixed order; and `TreeShape` + `TreeFrame` → `TreeView` / `TreeVisualizer`, for trees and binary trees (the shape is fixed per lesson, a step only changes marks, hidden nodes, visited nodes and badges)
- A renderer used by two or more fields gets promoted into `visualization/`.

## Design system

- **Tokens** (`design-system/tokens/tokens.css`): colors (OKLCH, cool indigo neutrals), type scale, radii that encode hierarchy (control < panel < stage), layered translucent shadows, motion curves and durations. Tailwind's default palette is removed, so only tokens exist as color utilities.
- **Field accents**: `<FieldScope hue={field.hue}>` re-derives the whole accent family from one number. A new field never touches CSS.
- **Dark mode**: `[data-theme="dark"]` on `<html>`. The inline script in `index.html` sets it before first paint. The `site/shell/theme.tsx` store then keeps it in sync.
- **Motion rules** (from Emil Kowalski's skills in `.claude/skills/`):
  - `ease-out` for things entering, `ease-in-out` for things moving on screen, `ease` for color changes. Never `ease-in`.
  - UI motion stays under 300ms. Explanatory visualizations can run longer and scale with playback speed.
  - Pressables scale to 0.97 on `:active`. Nothing animates from `scale(0)`.
  - Keyboard-triggered UI never animates. The ⌘K palette opens instantly.
  - Hover styles are gated to real pointers (`hover-capable:` variant).
  - `prefers-reduced-motion` turns visualization movement into instant state changes.
- **Code highlighting**: Shiki, lazily loaded in the browser with the JavaScript regex engine. Each language is its own chunk.
- `/design-system` is a living reference page with every token, primitive and renderer on it.

## Extending

| I want to… | Do this |
| --- | --- |
| Add a lesson | `pnpm new:topic <field> <category> <slug> "<Title>"` (also creates its visualizer skill: fill it in too), fill in the TODOs, then move it from `drafts` to `published` in the field's `topics/index.ts` |
| Add a category | Add an entry to `src/fields/<field>/categories.ts` |
| Add a field | `pnpm new:field <slug> "<Title>" <hue>`. Routes, nav, search and lint rules pick it up |
| Give a field its own visuals | Add `domain/<x>-frame.ts` and `visuals/<x>.tsx` in the field, export them from its `index.ts`, and use them in its `topics/_template` |
| Add a primitive | Add it under `design-system/`, export it from `design-system/index.ts`, and show it on `/design-system` |
| Change the look | Edit tokens first. Components read tokens, so most restyles are token changes |

## Visualizer skills

Each lesson ships a skill (`plugins/cs-visualizers/skills/visualize-<topic-slug>/`) that lets an AI assistant visualize that concept in the developer's own code, as a standalone HTML page. The page uses a generated kit (`plugins/cs-visualizers/kit/`) built from `tools/visualizer-kit/` and the site's design tokens, so it looks like the site. A marketplace manifest at `.claude-plugin/marketplace.json` serves both Claude Code and Copilot CLI. `pnpm new:topic` creates the skill, and tests enforce the pairing. See [`VISUALIZER-SKILLS.md`](VISUALIZER-SKILLS.md).

## Quality gates

`pnpm check` runs `tsc`, ESLint (including the boundary rules) and Vitest (catalog validation, search index, playback and recorder, frame helpers). Skill tests check that every lesson has a well-formed skill (and no TODO once published), and that the generated kit is current. A scaffold test copies the project to a temp folder, runs `new:field` and `new:topic`, then typechecks and lints the result, because the `_template` folders are excluded from both. Run it before every commit.
