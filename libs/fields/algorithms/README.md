# Algorithms

Three Nx projects: `shared/` (`@cs/algorithms-shared`: everything below except the manifest and lessons), `field/` (`@cs/algorithms`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Searching, Sorting and Advanced algorithms, in reading order
- `field/src/field.ts`: the manifest (hue 262, cobalt)
- `domain/array-frame.ts`: `ArrayFrame` (items with stable ids, marks, pointers, an optional in-play range) plus helpers (`swapItems`, `markAt`, `clearMarks`)
- `domain/complexity.ts`: the `Complexity` type for the cost table
- `domain/bucket-frame.ts`: `BucketFrame` (an input row, buckets that hold piles of items, an output row; every item in exactly one place)
- `visuals/`: `ArrayBars` (renderer; bars, or bubbles with `view: "bubbles"`) and `ArrayVisualizer` (bars + caption + controls + code trace); `BucketView` and `BucketVisualizer` for bucket-style sorts
- `domain/graph-frame.ts`: `GraphShape` (placed nodes, weighted edges) and `GraphFrame` (node marks, edge marks, badges, finished strip)
- `visuals/graph-view.tsx` / `graph-visualizer.tsx`: the weighted graph renderer, used by Dijkstra's algorithm
- `visuals/graph-layout.ts`: pure geometry shared with the kit (like the two below)
- `visuals/bucket-layout.ts` and `visuals/bubble-geometry.ts`: pure geometry shared with the visualizer kit (inlined by `pnpm build:kit`), so keep them dependency-free
- `components/complexity-table.tsx`: best, average and worst case, plus memory
- `field/template/`: what `pnpm new:topic algorithms …` copies (`index.ts` metadata, `timeline.ts` recorder, `lesson.tsx` body)

Write each algorithm as a plain function in `timeline.ts` that calls `rec.step(frame, caption, codeLine)` at every moment worth seeing.
