# CS learning site

Free, visual lessons that explain computer science by playing each idea out one step at a time. It's a pure client-side React app with no backend and no accounts.

Fields so far: **Algorithms**, **Design Patterns** and **Data Structures**. All three are scaffolded and show "Coming soon" until their first lesson is published.

## Stack

Nx (source libs), Vite, React 19, TypeScript, React Router, Tailwind CSS v4, Motion, Base UI, cmdk, Shiki and Zustand.

The repo is an Nx workspace: `apps/site`, shared libs (`kernel`, `design-system`, `visualization`) and, per field, a shared lib, a field lib and one lib per lesson. See `docs/ARCHITECTURE.md`.

## Commands

```bash
pnpm install
pnpm dev                 # http://localhost:5173
pnpm build               # static site in dist/
pnpm preview             # serve the build locally
pnpm check               # typecheck + lint (with architecture boundaries) + tests + build, only for projects your change affects
pnpm check:all           # the same for every project
pnpm graph               # the project graph

pnpm build:kit            # regenerate the visualizer kit after changing tokens or tools/visualizer-kit

pnpm new:topic algorithms sorting bubble-sort "Bubble sort"
pnpm new:topic design-patterns behavioral observer "Observer"
pnpm new:field data-structures "Data Structures" 160
```

New topics start in the `drafts` list of the field lib's `src/topics.ts`. They're visible in `pnpm dev` and left out of production builds until you move them to `published`.

## Deploying

`dist/` is a static single-page app. Any static host works (Netlify, Vercel, Cloudflare Pages, GitHub Pages, S3). Configure the host to serve `index.html` for unknown paths so deep links like `/algorithms/bubble-sort` load. For example, Netlify uses `/* /index.html 200` in `_redirects`.

## Visualizer skills (Claude Code and Copilot CLI)

Every lesson ships a skill so a developer can ask their AI assistant to visualize that concept in the code the assistant wrote: *"show me how the factory you added works"*. The assistant answers with one standalone HTML page in this site's style. `pnpm new:topic` creates the skill, and `pnpm check` fails if a lesson has none.

```
/plugin marketplace add davidpeled/Computer-Science-Learning-Site
/plugin install cs-visualizers@cs-learning-site
```

For Copilot CLI use `copilot plugin marketplace add davidpeled/Computer-Science-Learning-Site` and `copilot plugin install cs-visualizers@cs-learning-site`. Details: [`docs/VISUALIZER-SKILLS.md`](docs/VISUALIZER-SKILLS.md).

## Learn the codebase

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) covers the layers, content model, visualization model, design system and how to extend each one.
- `/design-system` in the running app shows every token, primitive and renderer.
- `.claude/skills/` holds Emil Kowalski's design-engineering skills (MIT), which the UI and motion follow.
