# Automata

Automata and formal languages. Three kinds of Nx projects: `shared/` (`@cs/automata-shared`), `field/` (`@cs/automata`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Foundations (alphabets, strings and languages), Regular languages (DFA, NFA, the subset construction, minimization, Thompson's construction, the pumping lemma), then Context-free languages and Turing machines, which are empty for now and show "Coming soon"
- `field/src/field.ts`: the manifest (hue 300)

One renderer, the **automaton**:

- `domain/automaton-frame.ts`: `AutomatonShape` (states placed by hand in percent of the stage, transitions with their symbols; fixed for a lesson) and `AutomatonFrame` (marks on states and arrows, hidden parts for constructions that grow, badges, the tape with its head, marks and x/y/z groups, and the verdict in words), plus `defineAutomaton`, `checkAutomatonFrame`, `inputTape` and `describeAutomaton`.
- `domain/machines.ts`: plain `Dfa` and `Nfa` data, `runDfa`, `runNfa`, `epsilonClosure`, `moveOn`, and `arrowsOf` / `arrowsOfShape`, so a lesson's test can check its picture is the machine that runs.
- `visuals/automaton-layout.ts`: the pure geometry (circles, straight, bowed and looping arrows, label pills, start arrows, badge spots), shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed (`AUTOMATON_`, `automaton`).
- `visuals/automaton-view.tsx`: `AutomatonView` / `AutomatonViewStatic` / `AutomatonVisualizer` (the code goes under the machine; `codeBeside` puts it beside on wide screens). A shape with no states draws only the tape, for lessons about strings.

`components/fact-table.tsx` has `FactTable`. `field/template/` is what `pnpm new:topic automata …` copies (`index.ts`, `timeline.ts`, `lesson.tsx`, `skill.md`).

Each lesson runs real code (a DFA or NFA run, or the construction itself, reporting events) and records its steps from that run. Its test checks the machine accepts the right language, that the drawn arrows are the machine's arrows, and that every step names known states, arrows and lines.
