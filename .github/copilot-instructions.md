# CS learning site: instructions for Copilot

A client-side React site (Vite) that teaches CS with step-by-step visualizations. Read `CLAUDE.md` and `docs/ARCHITECTURE.md` first; they apply to you too.

## Paradigm: a visualized concept is also a skill

A visualization is never finished as a page on the site alone. Every concept the site visualizes must also be portable: a developer can ask their assistant to visualize that concept as it was applied in the developer's own code. Lesson and skill are produced together (same as in `CLAUDE.md`).

In practice: every lesson that visualizes a concept ships a skill.

Every lesson (every lesson lib under `libs/fields/*/lessons/`) must have a matching skill at `plugins/cs-visualizers/skills/visualize-<topic-slug>/SKILL.md`. The skill lets a developer ask their assistant to visualize that concept as it was applied in the developer's own code ("show me how the factory you added works"). The assistant writes a standalone HTML page in the site's style from `plugins/cs-visualizers/kit/`.

- Create lessons with `pnpm new:topic <field> <category> <slug> "<Title>"` and fields with `pnpm new:field <slug> "<Title>" <hue 0-360>`. `new:topic` creates the lesson lib, its e2e project and its skill (from the field's `field/template/skill.md`). Do not delete or skip the skill. Do not hand-edit routes.
- Fill the skill's TODOs while you write the lesson: when to use it, the roles to look for in code, the scenario outline, the trade-offs. A lesson moved from `drafts` to `published` with TODOs left in its skill fails the check.
- Adding or changing a visualization section in an existing lesson? Update that lesson's skill in the same change.
- Changed `tools/visualizer-kit/`, `libs/design-system/src/tokens/`, or one of the shared layout files listed in `GEOMETRY_FILES` in `scripts/build-visualizer-kit.mjs`? Run `pnpm build:kit` and commit the generated `plugins/cs-visualizers/kit/` files. Never edit those by hand (the guide's source is `tools/visualizer-kit/GUIDE.md`).
- Changing what a lesson shows (sections, players, steps)? Update its `libs/fields/<field>/e2e/<slug>/src/lesson.spec.ts` in the same change and run `pnpm e2e:affected`. Deleting a lesson? Delete its skill and its e2e project too.
- Run `pnpm check` before finishing (only the projects your change affects; `pnpm check:all` runs everything). It fails when a lesson has no skill, a skill has no lesson, a published skill has TODOs, or the kit is stale.

Details: `docs/VISUALIZER-SKILLS.md`.

## Using the skills when asked to visualize your own change

When a user asks you to visualize or explain code you just wrote, use the matching `visualize-<concept>` skill (or `visualize-concept`), and follow `plugins/cs-visualizers/kit/GUIDE.md`. Show the user's real classes and lines, validate the page with `validate-scenario.cjs`, and do not modify their code.
