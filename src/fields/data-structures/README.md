# Data Structures

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

- `categories.ts` — groups of lessons, in reading order
- `field.ts` — the manifest registered in `src/fields/index.ts`
- `topics/` — one folder per lesson, plus `_template/` used by `pnpm new:topic`
- `domain/` — `linear-frame.ts`: the frame for stack and queue, plus their pure add/remove operations. `tree-frame.ts`: the shape and frame of a tree or binary tree, with the pure queries (depth, height, subtree, traversals) the lessons and playground share. `source-lines.ts`: finds a lesson's code line by text
- `visuals/` — `StackView` (pancakes), `QueueView` (people in a line), `TreeView` (nodes and edges, with an optional strip of visited nodes), and the layouts `linear-layout.ts` and `tree-layout.ts` (both shared with the visualizer kit)
- `components/` — `LinearPlayground` (push/pop buttons) and `TreePlayground` (pick a node, see its facts)
