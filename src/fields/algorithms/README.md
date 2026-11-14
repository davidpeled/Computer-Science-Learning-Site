# Algorithms

- `categories.ts`: Searching and Sorting, in reading order
- `field.ts`: the manifest (hue 262, cobalt)
- `domain/array-frame.ts`: `ArrayFrame` (items with stable ids, marks, pointers, an optional in-play range) plus helpers (`swapItems`, `markAt`, `clearMarks`)
- `domain/complexity.ts`: the `Complexity` type for the cost table
- `visuals/`: `ArrayBars` (renderer) and `ArrayVisualizer` (bars + caption + controls + code trace)
- `components/complexity-table.tsx`: best, average and worst case, plus memory
- `topics/_template/`: what `pnpm new:topic algorithms …` copies (`index.ts` metadata, `timeline.ts` recorder, `lesson.tsx` body)

Write each algorithm as a plain function in `timeline.ts` that calls `rec.step(frame, caption, codeLine)` at every moment worth seeing.
