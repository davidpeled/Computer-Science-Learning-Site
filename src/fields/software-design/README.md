# Software Design

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

- `categories.ts`: groups of lessons, in reading order (Domain-Driven Design and Frontend Architecture)
- `field.ts`: the manifest registered in `src/fields/index.ts` (hue 40, amber)
- `topics/`: one folder per lesson, plus `_template/` used by `pnpm new:topic`
- Each lesson is self-contained: a small real code file it displays and tests, a `scenario.ts` that records the steps, and `lesson.tsx`. Lessons must not import each other.
- Lessons use the shared diagram from `@/visualization` (`DiagramFrame`, `DiagramVisualizer`, `lineRange`), so this field has no frame types or renderers of its own.
