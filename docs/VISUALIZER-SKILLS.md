# Visualizer skills

Every lesson on the site explains one concept with a step-by-step visualization. Each of those lessons also ships a **skill** that lets a developer ask their AI assistant to visualize *that concept as the assistant applied it in their own code*.

> "Show me how the factory you added works."
> The assistant reads its own change, then writes one HTML page, in the site's design, that plays the factory step by step using the developer's real class names, files and lines.

This works in Claude Code and in GitHub Copilot CLI, from one marketplace.

## What ships

```
.claude-plugin/marketplace.json            the marketplace (Copilot CLI reads this path too)
plugins/cs-visualizers/
  .claude-plugin/plugin.json               the plugin
  skills/
    visualize-concept/SKILL.md             generic fallback for any concept
    visualize-<topic-slug>/SKILL.md        one per lesson (created by `pnpm new:topic`)
  kit/                                     GENERATED, do not edit by hand
    GUIDE.md                               rules every skill points to (hand-written)
    template.html                          the page an assistant copies and fills in
    validate-scenario.cjs                  checks a finished page
    examples/factory-dashboard.html        a worked example (a fictional change)
tools/visualizer-kit/                      sources of the kit
```

The kit is a single HTML file with no build step and no dependencies: the site's design tokens, a player (play, pause, step, scrub, speed, keyboard), a diagram renderer, a list renderer and code tracing. `pnpm build:kit` generates it, and the colors come straight from `src/design-system/tokens/tokens.css`, so the pages cannot drift from the site.

## The rule

**Every lesson that visualizes a concept has a skill named `visualize-<topic-slug>`.** This is enforced, not just documented:

- `pnpm new:topic` creates the skill from the field's `topics/_template/skill.md`.
- `pnpm check` fails when:
  - a lesson has no skill,
  - a skill has no lesson,
  - a **published** lesson's skill still contains `TODO`,
  - two fields use the same topic slug (skills are named after it),
  - a skill is malformed (name must match its folder, one-line description under 1024 characters, must point at `../../kit/GUIDE.md`),
  - the generated kit is stale.
- The scaffold test also proves `new:topic` and `new:field` create valid skills.

## Adding a lesson

1. `pnpm new:topic <field> <category> <slug> "<Title>"` creates the lesson **and** `plugins/cs-visualizers/skills/visualize-<slug>/SKILL.md`.
2. Write the lesson, and fill the skill at the same time. Both come from the same knowledge:
   - **description**: when an assistant should use it, with a natural example request.
   - **roles**: what to look for in a developer's code (for a pattern, its participants; for an algorithm, the loop shape and invariants).
   - **scenario outline**: the steps a good page contains, ending on the payoff.
   - **trade-offs**: the real gains and costs.
3. Move the topic from `drafts` to `published` in the field's `topics/index.ts`. Remove every `TODO` first or the check fails.

Adding or changing a visualization **section** in an existing lesson? Update that lesson's skill in the same change, so the page an assistant produces still matches what the lesson teaches.

## Adding a field

`pnpm new:field` writes a generic `topics/_template/skill.md`. Adapt it to the field (which scenario `kind` fits, what the roles are). Every lesson in the field then starts from it.

## Changing the kit

Edit `tools/visualizer-kit/` (or the design tokens), then run `pnpm build:kit` and commit the output. The renderers must stay in step with the site's: if you add a mark, a node kind or a frame feature to the site's renderers, add it to `validate.cjs`, `kit.js`, `components.css` and `GUIDE.md` too.

Two things to remember when editing `kit.js`: it is pasted into an inline `<script>`, so it must never contain a closing script tag (a test checks), and it shares one scope with `validate.cjs`.

## Using the skills (for developers)

Claude Code:

```
/plugin marketplace add <owner>/<repo>
/plugin install cs-visualizers@cs-learning-site
```

GitHub Copilot CLI:

```
copilot plugin marketplace add <owner>/<repo>
copilot plugin install cs-visualizers@cs-learning-site
```

For a local checkout, use its path in place of `<owner>/<repo>`. Then ask in plain words: *"visualize the observer you just wrote"*. The assistant picks the matching `visualize-<concept>` skill, or `visualize-concept` when there is none, and writes `docs/visualizations/<name>.html` in your repo.

## Why a template and a validator

An assistant fills a template far more reliably than it assembles a page from scratch, and the validator catches the mistakes it makes most (a message on an edge that does not exist, a step that marks an unknown node, a leftover placeholder). The page itself also shows a readable error box instead of a blank stage if a scenario is invalid.
