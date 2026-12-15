# Data Structures

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

Three Nx projects: `shared/` (`@cs/data-structures-shared`; paths below are inside `shared/src`), `field/` (`@cs/data-structures`: manifest and topic list) and `lessons/<slug>/` (one project per lesson).

- `categories.ts` — groups of lessons, in reading order
- `field/src/field.ts` — the manifest registered in `libs/fields/registry`
- `field/template/` — used by `pnpm new:topic`
- `domain/` — `linear-frame.ts`: the frame for stack and queue, plus their pure add/remove operations. `source-lines.ts`: finds a lesson's code line by text
- `visuals/` — `StackView` (pancakes), `QueueView` (people in a line), and the layout `linear-layout.ts` (shared with the visualizer kit). Trees (`TreeShape`, `TreeFrame`, `TreeView`, `TreeVisualizer`) live in `@cs/visualization` (`libs/visualization/src/tree/`), because the automata field draws syntax trees with them too
- `components/` — `LinearPlayground` (push/pop buttons) and `TreePlayground` (pick a node, see its facts)
