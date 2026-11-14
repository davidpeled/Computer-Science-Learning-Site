# Data Structures

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

- `categories.ts` — groups of lessons, in reading order
- `field.ts` — the manifest registered in `src/fields/index.ts`
- `topics/` — one folder per lesson, plus `_template/` used by `pnpm new:topic`
- `domain/` — `linear-frame.ts`: the frame for stack and queue, plus their pure add/remove operations
- `visuals/` — `StackView` (pancakes), `QueueView` (people in a line), `linear-layout.ts` (shared with the visualizer kit)
