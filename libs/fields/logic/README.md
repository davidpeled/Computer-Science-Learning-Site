# Logic

Propositional and first-order logic. Three kinds of Nx projects: `shared/` (`@cs/logic-shared`), `field/` (`@cs/logic`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: the units of the Open University of Israel's course 20466, Logic for Computer Science, in its order: Propositional logic (propositions and connectives, truth tables, equivalence and normal forms, formal proofs, soundness and completeness, compactness, plus two lessons the course does not have as units: SAT solving with DPLL and proof by induction), Predicate logic (predicates and quantifiers, proofs with quantifiers), Model theory (theories and their models, Herbrand structures) and Limits and extensions (Gödel's incompleteness theorem, many-sorted and second-order logic, definability). `field/src/topics.ts` lists the lessons in the same order.
- `field/src/field.ts`: the manifest (hue 130)

One renderer, the **truth table**:

- `domain/truth-table-frame.ts`: `TruthTableShape` (columns, inputs first, and the row count; fixed for a lesson, with an optional note column) and `TruthTableFrame` (cell values, row, cell and column marks, hidden rows and columns, notes, and the verdict in words), plus `defineTruthTable`, `checkTruthTableFrame`, and `formulaColumns` / `fullTruthTable` to build a formula's table (inner parts first, the whole formula last, the outermost parts kept when there is no room).
- `visuals/truth-table-layout.ts`: the limits (`TRUTH_*`) and cell text, shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed.
- `visuals/truth-table-view.tsx`: `TruthTableView` / `TruthTableViewStatic` / `TruthTableVisualizer`, a real `<table>` (T and F read as true and false); the code goes under the table unless `codeBeside`.

Domain code every lesson shares:

- `domain/formula.ts`: the `Formula` type, `parseFormula` (¬ ∧ ∨ → ↔, ASCII and words too, with readable errors), `show`, `evaluate` (reports each node, post-order), `apply` (the one definition of each connective), `assignments` (binary order), `subformulas`, `classify`, `equivalent`, and `formulaTree` (the formula as a shape for the shared tree renderer).
- `domain/proof.ts`: the propositional calculus as a Hilbert system: the axiom schemas A1 to A3 (`AXIOMS`), `instanceOf`, `checkLine` / `checkProof` (hypotheses, axioms, modus ponens), `selfImplication` (the proof of φ → φ), `deduction` (the deduction theorem as a program), `showProof` (every inner part bracketed) and `proofLineText` (a line short enough for a note cell). The formal proofs and soundness lessons use it.

`components/fact-table.tsx` has `FactTable`. Trees (a formula's evaluation, Kalmár's argument, the compactness search, the DPLL search, structural induction, a substitution) use `TreeVisualizer` from `@cs/visualization`, and graphs (a model of a theory, reachability) use `GraphVisualizer`. The first-order lessons keep their small formula languages to themselves (`predicate-proofs/src/first-order.ts`, `definability/src/formulas.ts`).

Each lesson runs real code (the evaluator, the proof checker, the deduction theorem, the fixpoint, the closure) and records its steps from that run. Its test runs the code shown on the page and checks it agrees with the field's own, and that every step fits the renderer.
