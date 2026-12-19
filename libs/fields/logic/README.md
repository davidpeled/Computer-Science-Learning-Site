# Logic

Propositional and first-order logic. Three kinds of Nx projects: `shared/` (`@cs/logic-shared`), `field/` (`@cs/logic`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: Propositional logic (propositions and connectives, truth tables), Automated reasoning (equivalence and normal forms, SAT solving with DPLL, resolution) and First-order logic (predicates and quantifiers)
- `field/src/field.ts`: the manifest (hue 130)

One renderer, the **truth table**:

- `domain/truth-table-frame.ts`: `TruthTableShape` (columns, inputs first, and the row count; fixed for a lesson, with an optional note column) and `TruthTableFrame` (cell values, row, cell and column marks, hidden rows and columns, notes, and the verdict in words), plus `defineTruthTable`, `checkTruthTableFrame`, and `formulaColumns` / `fullTruthTable` to build a formula's table (inner parts first, the whole formula last, the outermost parts kept when there is no room).
- `visuals/truth-table-layout.ts`: the limits (`TRUTH_*`) and cell text, shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed.
- `visuals/truth-table-view.tsx`: `TruthTableView` / `TruthTableViewStatic` / `TruthTableVisualizer`, a real `<table>` (T and F read as true and false); the code goes under the table unless `codeBeside`.

Domain code every lesson shares:

- `domain/formula.ts`: the `Formula` type, `parseFormula` (¬ ∧ ∨ → ↔, ASCII and words too, with readable errors), `show`, `evaluate` (reports each node, post-order), `apply` (the one definition of each connective), `assignments` (binary order), `subformulas`, `classify`, `equivalent`, and `formulaTree` (the formula as a shape for the shared tree renderer).
- `domain/clauses.ts`: literals and clauses (`parseClause`, `showClause`, `literalValue`, `clausesToFormula`), the input of the DPLL and resolution lessons.

`components/fact-table.tsx` has `FactTable`. Trees (a formula's evaluation, DPLL's search tree, a resolution proof) use `TreeVisualizer` from `@cs/visualization`; the DPLL lesson composes it with a clause table in its own `dpll-view.tsx`.

Each lesson runs real code (the evaluator, the solver, the resolution rule) and records its steps from that run. Its test runs the code shown on the page and checks it agrees with the field's own, and that every step fits the renderer.
