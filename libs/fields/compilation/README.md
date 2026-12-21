# Compilation

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

- `shared/` (`@cs/compilation-shared`): categories, frame types and renderers its lessons use (add `domain/`, `visuals/`, `components/` as needed)
- `field/` (`@cs/compilation`): the manifest and the topic list, registered in `libs/fields/registry`. `field/template/` is what `pnpm new:topic` copies
- `lessons/<slug>/` (`@cs/lesson-<slug>`): one Nx project per lesson, created by `pnpm new:topic`
