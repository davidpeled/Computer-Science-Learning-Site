# Formal Verification

How to be sure that a program is right on every run. Three kinds of Nx projects: `shared/` (`@cs/formal-verification-shared`), `field/` (`@cs/formal-verification`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Foundations (the introduction, which is about concurrency and interleavings, then transition systems, safety and liveness), Program proofs (program semantics, Hoare logic, weakest preconditions, SMT solving, Dafny for LLM-written TypeScript) and Model checking (temporal logic, Büchi automata, binary decision diagrams)
- `field/src/field.ts`: the manifest (hue 324)

The field has no renderer of its own. States and moves use the **automaton**, proofs line by line and tables of facts use the **trace**, and derivations use the **tree**, all from `@cs/visualization`.

Code the lessons share:

- `domain/transition-system.ts`: a `TransitionSystem` (start, moves, a key for each state), `explore` (breadth-first search that remembers how each state was reached) and `findLasso` (a way in and a circle that stays inside given states).
- `domain/mutex.ts`: three locks for two threads as transition systems: `checkThenTake` (broken), `plainLock` (safe, not fair) and `petersonLock`. `domain/mutex-pictures.ts` places their states.
- `domain/system-picture.ts`: `drawSystem` turns an explored system and a place for each state into an `AutomatonShape`, and fails when a state has no place. So a picture always has exactly the states and arrows the code found.
- `domain/expression.ts` and `domain/program.ts`: a small language of whole numbers, with a parser, an evaluator, substitution and small steps.
- `domain/weakest-precondition.ts`: `weakestPrecondition`, and `obligationsOf` for what is left to prove when there are loops.

`components/fact-table.tsx` has `FactTable`. `field/template/` is what `pnpm new:topic formal-verification …` copies.

The Dafny lesson cannot run Dafny in the browser. Its answers come from real runs of LemmaScript and Dafny (versions in its `source.ts`), and its test backs each one with a search over small bills. Change the code on that page and you have to run the tools again.

Each lesson runs real code (the search, the interpreter, the solver, the diagrams) and records its steps from that run. Its test checks that run against a second way to get the answer where there is one, and that every step fits the renderer.
