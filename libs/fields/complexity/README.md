# Complexity

Three Nx projects: `shared/` (`@cs/complexity-shared`), `field/` (`@cs/complexity`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Foundations (Big O and little o), Time complexity and Memory complexity, in reading order
- `field/src/field.ts`: the manifest (hue 225)
- `domain/growth-frame.ts`: `GrowthChart` (axes and curves, fixed for a lesson; a curve is a sum of terms such as `3n + 8`) and `GrowthFrame` (curve and point marks, hidden curves, measured runs as points, an optional threshold line, and the work grid of the current run), plus helpers (`defineChart`, `curve`, `cells`, `costAt`)
- `domain/classes.ts`: `CLASS_CURVES`, the common classes from `1` to `n!` as chart curves with stable ids
- `visuals/growth-layout.ts`: pure geometry shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed (`GROWTH_`, `growth`)
- `visuals/growth-chart.tsx`, `visuals/growth-view.tsx`: `GrowthChartView` (the SVG chart), `WorkGrid`, `GrowthView` / `GrowthViewStatic` and `GrowthVisualizer` (grid and chart, caption, code trace, controls)
- `components/growth-table.tsx`: `GrowthTable`, steps per class at a few input sizes
- `field/template/`: what `pnpm new:topic complexity …` copies (`index.ts`, `source.ts`, `timeline.ts`, `lesson.tsx`, `skill.md`)

A lesson runs real code (in `source.ts`) on a few input sizes in `timeline.ts`, counting one unit of work or memory per grid cell, and checks in its test that the counts come from running the same code.
