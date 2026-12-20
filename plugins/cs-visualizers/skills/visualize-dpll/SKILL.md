---
name: visualize-dpll
description: Use when the user asks to visualize, trace or explain a SAT solver, a constraint search with propagation, or code you wrote that encodes a problem as clauses, for example "show me how the solver finds a valid set of package versions", "walk me through the backtracking in this scheduler" or "why does the solver say this config is impossible". Produces a self-contained HTML page in the CS learning site's style that runs DPLL on the user's real clauses: guesses, values forced by unit propagation, conflicts and backtracking, with every clause's state. Typical for dependency resolvers, schedulers and timetablers, configuration checkers, Sudoku and puzzle solvers, and code using MiniSat, PySAT, OR-Tools CP-SAT or Z3.
---

# Visualize: SAT solving with DPLL (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to DPLL. The site's lesson ("Logic / SAT solving with DPLL") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `SAT solving with DPLL`, scenario `kind` = `"truth-table"` (the clauses under the current values) or `"tree"` (the search tree). The site shows both side by side; a page has one visualizer, so pick the one that carries the user's question and describe the other in the captions. Prefer `"truth-table"`: it shows why each value is forced.

## 1. Find the clauses and the search

- **Variables**: each yes/no decision (`useVersion_2_1`, `alice_monday`, `cell_3_4_is_7`). Give them short names for the columns and a sentence saying what each means.
- **Clauses**: each constraint as an "or" of literals. In solver code they are arrays of signed integers (`[1, -3]` is x1 ∨ ¬x3) or calls like `addClause`. "At most one of a, b" is the clause ¬a ∨ ¬b; "requires" is ¬a ∨ b.
- **The search**: a hand-written backtracker (recursive `solve` with an undo), or a library. With a library, the search is not their code: run DPLL on a small real instance of their encoding, and say that real solvers add clause learning on top.
- **Size**: at most 8 variables (columns) and 16 clauses (rows) on the page; pick a small instance that still needs one wrong guess.

## 2. Scenario outline (8 to 14 steps)

With `"truth-table"`: one row per clause (`C1`, `C2`, … in the caption), one column per variable, a cell holds the literal (`"p"`, `"¬p"`) or `null`. `"noteLabel": "Clause says"`, and each step's note per row is `"true"`, `"open"`, `"forces r"` or `"false: conflict"`. Mark true literals `settled` and false ones `dim`; mark assigned variables' columns `accent`.

1. Every clause open, no values. Say how many assignments brute force would try (2ⁿ).
2. A guess: the first unassigned variable in the order, true first. Say it is a guess.
3. Unit propagation: a clause with one open literal left (`focus` the row) forces it. One step per forced value. Say no guess was needed.
4. A conflict: a clause with every literal false (row `change`). Say which values together caused it.
5. Backtrack: undo the guess and everything it forced, try the other value. Say how many assignments that one conflict ruled out (2 to the number of unassigned variables).
6. The end: every clause true, `verdict` "Satisfiable: …" with the assignment in the code's words; or every branch failed, `verdict` "Unsatisfiable", and what that means for the user (no set of versions works, the timetable is impossible).

With `"tree"`: the root is `start`, each guess and each forced value is a node below the one before it (labels like `p=T`), a conflict node gets a badge `✗ C4`, dead branches are `dim`, the current path `accent`, the satisfying path `settled`.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Variable | A yes/no decision, often an integer id in solver code |
| Clause | A constraint: `addClause`, an inner array, a rule in the encoding |
| Unit propagation | Forced values: "if all others are false, this one must be true" |
| Decision / branch | The guess, and the variable order (a heuristic, or just the first) |
| Conflict and backtrack | Where a clause becomes false, and the undo |
| Learned clause | In CDCL: the clause added after a conflict |

## 4. Points to make

- **Propagation does most of the work.** Count guesses against forced values on the page; usually most values are forced.
- **Order matters.** The same clauses can take one guess or many depending on which variable is tried first. If the user's search uses a fixed order, say what a better order would be (most constrained first, or the variables in recent conflicts).
- **Unsatisfiable is an answer.** For "is this config possible?", UNSAT is a proof by exhaustion. If the user needs to show why, ask the solver for an unsat core or a proof (`visualize-resolution`).
- **Encoding size.** "At most one of n" as pairwise clauses is n(n−1)/2 clauses; for large n, a sequential or ladder encoding is linear.
- **What real solvers add:** clause learning (CDCL), non-chronological backjumping, watched literals, restarts. If the user wrote their own backtracker for a large problem, a library will likely be much faster.

## Finish

Validate the page and tell the user where it is, as the guide describes.
