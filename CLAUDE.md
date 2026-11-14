# CS learning site

Pure client-side React SPA (Vite) that teaches CS with step-by-step visualizations. No server code, no auth.

- Read `docs/ARCHITECTURE.md` before structural changes. Layer boundaries are enforced by ESLint; don't disable the rules, move code to the right layer instead.
- Add content with `pnpm new:topic` / `pnpm new:field`. Don't hand-edit routes: routing is generic over the registry in `src/fields/index.ts`.
- Styling uses design tokens only (`src/design-system/tokens/tokens.css`). Tailwind's default palette is removed on purpose. Never use raw colors in components.
- Visualizations use the shared marks: `focus` / `change` / `settled` / `accent` / `dim`. Don't invent new colors for meaning.
- UI and motion follow the skills in `.claude/skills/` (Emil Kowalski, MIT). Use `animate` when building motion, `review-animations` before finishing UI work, and `pick-ui-library` before adding a dependency.
- Import Base UI, cmdk and motion only through `@/design-system` (lint enforces it). Add a wrapper or re-export there when a new need comes up.
- Run `pnpm check` before finishing.
