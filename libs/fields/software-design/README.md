# Software Design

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

Three Nx projects: `shared/` (`@cs/software-design-shared`: categories and `defineTopic`), `field/` (`@cs/software-design`: manifest and topic list) and `lessons/<slug>/` (one project per lesson).

- `shared/src/categories.ts`: groups of lessons, in reading order (Domain-Driven Design and Frontend Architecture)
- `field/src/field.ts`: the manifest registered in `libs/fields/registry` (hue 40, amber)
- `lessons/<slug>/`: one Nx project per lesson; `field/template/` is used by `pnpm new:topic`
- Each lesson is self-contained: a small real code file it displays and tests, a `scenario.ts` that records the steps, and `lesson.tsx`. Lessons must not import each other.
- Lessons use the shared diagram from `@cs/visualization` (`DiagramFrame`, `DiagramVisualizer`, `lineRange`), so this field has no frame types or renderers of its own.
