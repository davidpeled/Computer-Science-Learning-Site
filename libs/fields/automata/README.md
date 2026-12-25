# Automata

Automata and formal languages. Three kinds of Nx projects: `shared/` (`@cs/automata-shared`), `field/` (`@cs/automata`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Foundations (alphabets, strings and languages), Regular languages (DFA, NFA, the subset construction, minimization, the product construction, Thompson's construction, the pumping lemma), Context-free languages (pushdown automata, CYK parsing, the pumping lemma for context-free languages), Turing machines (the simulator) and Computability (decidable and recognizable languages, reductions, Rice's theorem)
- `field/src/field.ts`: the manifest (hue 300)

One renderer, the **automaton**. It lives in `libs/visualization/src/automaton/` because formal verification draws with it too, and `shared` re-exports it:

- `automaton-frame.ts` (in `libs/visualization/src/automaton/`, like the next two): `AutomatonShape` (states placed by hand in percent of the stage, transitions with their symbols; fixed for a lesson) and `AutomatonFrame` (marks on states and arrows, hidden parts for constructions that grow, badges, the tape with its head, marks and x/y/z groups, a pushdown automaton's `stack`, a CYK `chart` drawn as a pyramid over the word, and the verdict in words), plus `defineAutomaton`, `checkAutomatonFrame`, `inputTape` and `describeAutomaton`.
- `domain/turing.ts`: plain `TuringMachine` data (missing rules reject, `␣` is the blank), `runTuring` with a step budget (outcome accept, reject or still running), `arrowsOfTuring` (rule labels such as `0→x,R`), and the frame helpers `turingTape` (the head under its cell, a window of 16 cells on a long tape), `turingStartFrame`, `turingMoveFrame` and `describeTuringMove`. Reduction and Rice lessons use the shared diagram renderer from `@cs/visualization` instead.
- `domain/machines.ts`: plain `Dfa` and `Nfa` data, `runDfa`, `runNfa`, `epsilonClosure`, `moveOn`, and `arrowsOf` / `arrowsOfShape`, so a lesson's test can check its picture is the machine that runs.
- `automaton-layout.ts`: the pure geometry (circles, straight, bowed and looping arrows, label pills, start arrows, badge spots), shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed (`AUTOMATON_`, `automaton`).
- `automaton-view.tsx`: `AutomatonView` / `AutomatonViewStatic` / `AutomatonVisualizer` (the code goes under the machine; `codeBeside` puts it beside on wide screens). A shape with no states draws only the tape, for lessons about strings.

`components/fact-table.tsx` has `FactTable`. `components/pumping-game.tsx` has `PumpingGame`, the "try to escape" game of both pumping lemma lessons (`kind` "regular" splits xyz, "context-free" splits uvxyz), built on `pumpParts` in `domain/pumping.ts`. `field/template/` is what `pnpm new:topic automata …` copies (`index.ts`, `timeline.ts`, `lesson.tsx`, `skill.md`).

Each lesson runs real code (a DFA or NFA run, or the construction itself, reporting events) and records its steps from that run. Its test checks the machine accepts the right language, that the drawn arrows are the machine's arrows, and that every step names known states, arrows and lines.
