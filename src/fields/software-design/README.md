# Software Design

A field (bounded context) of the site. See `docs/ARCHITECTURE.md` for the rules.

- `categories.ts` — groups of lessons, in reading order
- `field.ts` — the manifest registered in `src/fields/index.ts`
- `topics/` — one folder per lesson, plus `_template/` used by `pnpm new:topic`
- `domain/` — this field's frame types and pure helpers (add as needed)
- `visuals/` — renderers for those frames (add as needed)
