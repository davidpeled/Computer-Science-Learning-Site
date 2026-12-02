# Contributing

Thanks for helping. Lessons, fixes to explanations, accessibility improvements and bug reports are all welcome.

## Set up

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

You need Node 24 and pnpm (the version is pinned in `package.json`; `corepack enable` picks it up).

## Before you start

- Read [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md). Layer boundaries are enforced by ESLint: move code to the right layer instead of disabling a rule.
- [`CLAUDE.md`](CLAUDE.md) holds the working rules. They apply to humans as much as to AI assistants.
- For a large change (a new field, a new kind of visualization), open an issue first so we can agree on the shape.

## Adding a lesson

```bash
pnpm new:topic <field> <category> <slug> "<Title>"
```

This creates two things that ship together:

1. the lesson, in `libs/fields/<field>/lessons/<slug>`, and
2. its visualizer skill, in `plugins/cs-visualizers/skills/visualize-<slug>/SKILL.md`.

Write both in the same change. New lessons start in the `drafts` list of the field's `src/topics.ts` and only appear in `pnpm dev`. Move the lesson to `published` once the lesson and its skill are done (no TODOs left). See [`docs/VISUALIZER-SKILLS.md`](docs/VISUALIZER-SKILLS.md).

## Style

- Colors come from design tokens only (`libs/design-system/src/tokens/tokens.css`). No raw colors in components.
- Visualizations use the shared marks: `focus`, `change`, `settled`, `accent`, `dim`.
- Motion follows the rules in `docs/ARCHITECTURE.md` (the "Motion rules" section).
- Never hand-edit `plugins/cs-visualizers/kit/`. Change `tools/visualizer-kit/` and run `pnpm build:kit`.

## Before opening a pull request

```bash
pnpm check
```

It runs typecheck, lint, tests and build for the projects your change affects, and it fails when a lesson has no skill, a published skill has TODOs, or the visualizer kit is stale. CI runs the same affected check on every pull request (against its merge base with `main`) and on every push to `main` (against the last green commit).

Keep pull requests focused: one lesson or one fix per PR is easiest to review.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
