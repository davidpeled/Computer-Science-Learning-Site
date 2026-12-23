# Compilation

How the text of a program becomes instructions a machine can run. Three kinds of Nx projects: `shared/` (`@cs/compilation-shared`), `field/` (`@cs/compilation`: manifest and topic list) and `lessons/<slug>/` (one project per lesson). Paths below are inside `shared/src` unless noted.

- `categories.ts`: the course of the Open University of Israel, Compilation (20364), and its textbook (Aho, Lam, Sethi and Ullman, *Compilers: Principles, Techniques, and Tools*, 2nd ed.), in its order: Lexing and parsing (the phases of a compiler, lexical analysis, FIRST and FOLLOW, LL(1) parsing, LR parsing), Translation and meaning (syntax-directed translation, type checking, three-address code) and Run time and code generation (activation records, basic blocks and flow graphs, code generation, data-flow analysis). `field/src/topics.ts` lists the lessons in the same order.
- `field/src/field.ts`: the manifest (hue 215)

One renderer, the **trace**. It lives in `libs/visualization/src/trace/` because formal verification draws with it too, and `shared` re-exports it:

- `trace-frame.ts` (in `libs/visualization/src/trace/`, like the next two): `TraceShape` (which parts the trace has, fixed for a lesson: a stack, an input, a table with its rows and columns, an output with its first line number) and `TraceFrame` (each part's contents and marks, the action and the verdict in words), plus `defineTrace`, `checkTraceFrame` (every declared part, and only those, on every step), `emptyTable`, `traceCell`, `describeTrace` and `readInput`.
- `trace-layout.ts`: the limits (`TRACE_*`) and cell keys, shared with the visualizer kit (inlined by `pnpm build:kit`), so keep it dependency-free and its names prefixed.
- `trace-view.tsx`: `TraceView` / `TraceViewStatic` / `TraceVisualizer`: action on top, a band with a horizontal stack and the input, then a vertical stack, the table and the output side by side, the verdict underneath. Ligatures are off, so `>=` reads as two characters.

Domain code the lessons share:

- `domain/grammar.ts`: grammars (`parseGrammar`, ε and `$`), `firstSets` / `followSets` (fixpoints that keep every round), `ll1Table` and `ll1Parse`, LR(0) items (`closure`, `gotoSet`, `lr0Automaton`), `slrTable`, `slrConflicts` and `lrParse`. `domain/grammars.ts` has the textbook's expression grammars. The construction reproduces the textbook's 12 SLR states and their numbering.
- `domain/expr.ts`: a small statement language (`tokenize`, `parseAssignment`, trees for the tree renderer), `checkTypes` (with int to float widening) and `lowerAssignment` (three-address code).
- `domain/flow.ts`: the sum-the-positives loop in three-address code, `leaders`, `basicBlocks`, `flowGraph` and `useDef`, used by the basic blocks and data-flow lessons.

`components/fact-table.tsx` has `FactTable`. Parse trees and typed expression trees use `TreeVisualizer` from `@cs/visualization`, and the phases and flow graphs `DiagramVisualizer`.

Each lesson runs real code (the lexer's DFA, the parsers, the attribute rules, the checker, the generator, the analysis) and records its steps from that run. Its test runs the code shown on the page and checks it agrees with the field's own, and that every step fits the renderer.
