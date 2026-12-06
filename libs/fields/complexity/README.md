# Complexity

Three Nx projects: `shared/` (`@cs/complexity-shared`), `field/` (`@cs/complexity`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Foundations (Big O and little o, What a complexity class is), Time classes (P, NP, co-NP, NP-complete, NP-hard, EXPTIME) and Space classes (L, NL, PSPACE, EXPSPACE), in reading order
- `field/src/field.ts`: the manifest (hue 225)

Two renderers:

- **Class map** (most lessons): `domain/class-map-frame.ts` has `ClassMap` (the problems on the map and their regions, fixed for a lesson) and `ClassMapFrame` (marks, hidden classes and problems, reduction arrows), plus `defineClassMap`, `recordClassMap` (a story as a list of beats) and `checkClassMapFrame`. `domain/problems.ts` lists well-known problems (`PROBLEMS`) with their regions. `visuals/class-map-layout.ts` is the pure geometry, shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed (`CLASS_MAP_`, `classMap`). `visuals/class-map.tsx` has `ClassMapView` / `ClassMapViewStatic` / `ClassMapVisualizer`.
- **Growth chart** (Big O, and memory in L and EXPSPACE): `domain/growth-frame.ts` (`GrowthChart`, `GrowthFrame`, helpers), `domain/classes.ts` (`CLASS_CURVES`, the common growth rates), `visuals/growth-layout.ts` (pure geometry shared with the kit, prefixed `GROWTH_`, `growth`), `visuals/growth-chart.tsx` and `visuals/growth-view.tsx` (`GrowthVisualizer`).

`components/` has `GrowthTable` and `ProblemTable`. `field/template/` is what `pnpm new:topic complexity …` copies (`index.ts`, `timeline.ts`, `lesson.tsx`, `skill.md`).

A class lesson usually has two visualizers: one that runs real code (an algorithm, a checker or a reduction, with `GraphVisualizer` from `@cs/visualization` or `GrowthVisualizer`) and one story on the class map. Its test checks the run comes from the same code shown beside it, and that every map step names known classes and problems.
