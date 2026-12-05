# CS learning site

Pure client-side React SPA (Vite) that teaches CS with step-by-step visualizations. No server code, no auth.

## Paradigm: a visualized concept is also a skill

Every concept this site visualizes must be **portable**: a developer can ask their AI assistant to visualize that same concept as the assistant applied it in the developer's own code ("show me how the factory you added works"), and get a standalone HTML page in this site's style, with the same player and the same colors, explaining the developer's real classes and lines.

So a visualization is never finished as a page on the site alone. It has two outputs, produced together:

1. the **lesson** on the site (`libs/fields/<field>/lessons/<slug>`, its own Nx project), and
2. the **skill** that teaches an assistant to produce the same explanation for someone else's code (`plugins/cs-visualizers/skills/visualize-<slug>/SKILL.md`), built on the shared kit in `plugins/cs-visualizers/kit/`. Claude Code and Copilot CLI both load it from `.claude-plugin/marketplace.json`.

How to apply it:

- `pnpm new:topic` creates both. Never skip or delete the skill.
- Fill the skill while you write the lesson, not after: when to trigger it, the roles to look for in code, the scenario outline, the trade-offs. Finish it before moving a topic from `drafts` to `published`.
- Adding or changing a visualization section in an existing lesson? Update that lesson's skill in the same change.
- Adding a new kind of visualization (a mark, a node kind, a renderer) to the site? Add it to `tools/visualizer-kit/` too, then run `pnpm build:kit` and commit the output. Never hand-edit anything in `plugins/cs-visualizers/kit/`: it is entirely generated (the guide's source is `tools/visualizer-kit/GUIDE.md`, and the shared geometry is the site's own: `libs/visualization/src/diagram/geometry.ts`, `libs/fields/algorithms/shared/src/visuals/bucket-layout.ts`, `.../bubble-geometry.ts`, and the other layout files listed in `GEOMETRY_FILES` in `scripts/build-visualizer-kit.mjs`).
- Deleting a lesson? Delete its skill.
- `pnpm check` enforces the pairing: it fails when a lesson has no skill, a skill has no lesson, a published skill has TODOs, or the kit is stale.

Details: `docs/VISUALIZER-SKILLS.md`.

## Working rules

- Read `docs/ARCHITECTURE.md` before structural changes. Layer boundaries are enforced by ESLint; don't disable the rules, move code to the right layer instead.
- Add content with `pnpm new:topic` / `pnpm new:field`. Don't hand-edit routes: routing is generic over the registry in `libs/fields/registry/src/index.ts`.
- Styling uses design tokens only (`libs/design-system/src/tokens/tokens.css`). Tailwind's default palette is removed on purpose. Never use raw colors in components.
- Visualizations use the shared marks: `focus` / `change` / `settled` / `accent` / `dim`. Don't invent new colors for meaning.
- UI and motion follow the motion rules in `docs/ARCHITECTURE.md`.
- Import Base UI, cmdk and motion only through `@cs/design-system` (lint enforces it). Add a wrapper or re-export there when a new need comes up.
- This is an Nx workspace: `apps/site`, `libs/kernel`, `libs/design-system`, `libs/visualization`, and per field `shared` / `field` / one lib per lesson (`libs/fields/<field>/lessons/<slug>`). Import other projects only through their `@cs/*` alias. A lesson may import its own field's `@cs/<field>-shared` plus kernel, design-system and visualization, never another lesson. Shared code a lesson needs goes in `<field>-shared`.
- Every lesson has its own e2e project, `lesson-<slug>-e2e` in `libs/fields/<field>/e2e/<slug>` (`pnpm new:topic` creates it). Changing what a lesson shows (sections, players, steps)? Update its `src/lesson.spec.ts` in the same change, and run `pnpm e2e:affected`. Deleting a lesson? Delete its e2e project too.
- Run `pnpm check` before finishing (it runs only what your change affects; `pnpm check:all` runs everything).
