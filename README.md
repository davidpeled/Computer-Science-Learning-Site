# CS learning site

[![CI](https://github.com/davidpeled/Computer-Science-Learning-Site/actions/workflows/ci.yml/badge.svg)](https://github.com/davidpeled/Computer-Science-Learning-Site/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Live site](https://img.shields.io/badge/live%20site-GitHub%20Pages-2ea44f)](https://davidpeled.github.io/Computer-Science-Learning-Site/)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/davidpeled/Computer-Science-Learning-Site/badge)](https://scorecard.dev/viewer/?uri=github.com/davidpeled/Computer-Science-Learning-Site)

Free, visual lessons that explain computer science by playing each idea out one step at a time. It's a pure client-side React app with no backend and no accounts.

**Live site: [davidpeled.github.io/Computer-Science-Learning-Site](https://davidpeled.github.io/Computer-Science-Learning-Site/)**

![The home page: "Watch computer science happen." next to an animated bar chart](docs/screenshots/home.png)

Fields so far:

- **Algorithms**: sorting (bubble, merge, quick, bucket), binary search, BFS, DFS, greedy algorithms, graph coloring, dynamic programming, A* and loop invariants.
- **Data Structures**: stack, queue, tree, binary tree, binary search tree, AVL tree, red-black tree, heap, trie, linked list, hash map, graph and union-find.
- **Design Patterns**: all 23 classic patterns (strategy, observer, visitor, decorator, factory method, builder and the rest), plus pub-sub.
- **Software Design**: structure, entities, value objects, aggregates, repositories, bounded contexts, componentization, design systems, localization and dependency injection.
- **Automata**: formal languages, DFAs, NFAs, subset construction, DFA minimization, the product construction, Thompson's construction and the pumping lemma; pushdown automata, CYK parsing and the pumping lemma for context-free languages; Turing machines, decidable languages, reductions and Rice's theorem.
- **Complexity**: Big-O notation, complexity classes (P, NP, co-NP, NP-complete, NP-hard, EXPTIME, L, NL, PSPACE, EXPSPACE) and the halting problem.
- **Logic**, in the order of the Open University of Israel's course Logic for Computer Science (20466): propositions and connectives, truth tables, equivalence and normal forms, SAT solving, proof by induction, formal proofs, soundness and completeness, compactness; predicates and quantifiers, proofs with quantifiers; theories and their models, Herbrand structures; Gödel's incompleteness theorem, many-sorted and second-order logic, and definability.
- **Compilation**, following the Open University of Israel's course Compilation (20364) and its textbook, Aho, Lam, Sethi and Ullman's *Compilers: Principles, Techniques, and Tools*: the phases of a compiler, lexical analysis, FIRST and FOLLOW, LL(1) parsing, LR parsing; syntax-directed translation, type checking, three-address code; activation records, basic blocks and flow graphs, code generation and data-flow analysis.
- **Formal Verification**: an introduction with interleavings and race conditions, transition systems, safety and liveness; program semantics, Hoare logic, weakest preconditions and SMT solving; temporal logic, Büchi automata and binary decision diagrams.

## Screenshots

Every lesson has a step-by-step player: play, pause, step back and forth, or change the speed. A plain-language caption explains each move, and the code that runs is highlighted alongside. The same colors mean the same thing everywhere: amber is what the idea is looking at, coral is what's changing, and teal is done.

| | |
| --- | --- |
| ![Bubble sort: two amber bubbles being compared, with the matching line highlighted in the code](docs/screenshots/bubble-sort.png) | ![A* search in dark mode: expanded places in teal, open places in blue, the new road in coral](docs/screenshots/a-star-dark.png) |
| **Bubble sort.** The pair being compared, and the line of code doing it. | **A\* search, dark mode.** Which places are open, expanded, or never looked at. |
| ![Hash map: hash("eve") % 4 = 0 sends the lookup straight to bucket 0](docs/screenshots/hash-map.png) | ![Observer: PriceTicker notifies PriceChart with update(130)](docs/screenshots/observer.png) |
| **Hash map.** A key hashes straight to its bucket, collisions and all. | **Observer.** A subject notifying its observers, one message at a time. |
| ![Dependency injection: OrderService calls save(42) on the OrderRepository interface, the SQL adapter receives it](docs/screenshots/dependency-injection.png) | ![The Algorithms field page: lessons grouped into Searching, Sorting and Advanced algorithms](docs/screenshots/field.png) |
| **Dependency injection.** A call goes through the interface to whichever adapter was injected. | **A field page.** Lessons grouped by category, each with its level and reading time. |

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
pnpm e2e                 # build, then every e2e project: the site's pages, and each lesson's own suite (axe, light and dark)
pnpm e2e:affected        # only the e2e projects your change affects (what CI runs)
pnpm exec nx e2e lesson-bubble-sort-e2e   # one lesson's e2e suite
pnpm test               # unit tests for every project (pnpm test:watch to rerun on save)
pnpm lint                # lint every project, including the architecture boundaries
pnpm typecheck           # type-check every project
pnpm graph               # the project graph

pnpm build:kit           # regenerate plugins/cs-visualizers/kit/ after changing tokens, tools/visualizer-kit/ or a shared layout file (GEOMETRY_FILES in scripts/build-visualizer-kit.mjs)

# pnpm new:topic <field> <category> <slug> "<Title>"   (creates the lesson, its e2e project and its skill)
pnpm new:topic algorithms sorting bubble-sort "Bubble sort"
pnpm new:topic design-patterns behavioral observer "Observer"
# pnpm new:field <slug> "<Title>" <hue 0-360>
pnpm new:field data-structures "Data Structures" 160
```

To build for a sub-path, set `BASE_PATH` (for example `BASE_PATH=/Computer-Science-Learning-Site/ pnpm build`).

New topics start in the `drafts` list of the field lib's `src/topics.ts`. They're visible in `pnpm dev` and left out of production builds until you move them to `published`.

## Deploying

The site is published at **https://davidpeled.github.io/Computer-Science-Learning-Site/**. Every push to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. The workflow builds with the Pages base path. The build prerenders a `<route>/index.html` for the home page, every field and every published lesson, each with its own title, description, canonical URL and link-preview tags, plus `sitemap.xml` and `robots.txt` (see `apps/site/prerender.ts`). So deep links like `/algorithms/bubble-sort` return 200. `index.html` is also copied to `404.html`, so any other path still loads the app and shows its not-found page. One-time setup: in the repository settings, set **Pages → Source** to **GitHub Actions**.

`dist/` is a plain static single-page app, so any other static host works too (Netlify, Vercel, Cloudflare Pages, S3). Configure it to serve `index.html` for unknown paths. For example, Netlify uses `/* /index.html 200` in `_redirects`.

## Visualizer skills (Claude Code and Copilot CLI)

Every lesson ships a skill so a developer can ask their AI assistant to visualize that concept in the code the assistant wrote: *"show me how the factory you added works"*. The assistant answers with one standalone HTML page in this site's style. `pnpm new:topic` creates the skill, and `pnpm check` fails if a lesson has none.

```
/plugin marketplace add davidpeled/Computer-Science-Learning-Site
/plugin install cs-visualizers@cs-learning-site
```

For Copilot CLI:

```
copilot plugin marketplace add davidpeled/Computer-Science-Learning-Site
copilot plugin install cs-visualizers@cs-learning-site
```

Details: [`docs/VISUALIZER-SKILLS.md`](docs/VISUALIZER-SKILLS.md).

## Learn the codebase

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) covers the layers, content model, visualization model, design system and how to extend each one.
- `/design-system` in the running app shows every token, primitive and renderer.

## Contributing

Contributions are welcome. Start with [`CONTRIBUTING.md`](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md). Report security issues as described in [`SECURITY.md`](SECURITY.md).

## Author

Created and maintained by [David Peled](https://github.com/davidpeled).

## License

[MIT](LICENSE) © 2026 David Peled. You're free to use, change and share this code, as long as you keep the copyright notice and license text with it.

The site bundles open-source packages (MIT, ISC, Apache-2.0, 0BSD) and two self-hosted fonts, JetBrains Mono and Schibsted Grotesk (SIL Open Font License 1.1). Every build writes their notices to `THIRD_PARTY_LICENSES.txt` at the site root (see `apps/site/third-party-licenses.ts`).
