---
name: visualize-truth-tables
description: Use when the user asks to visualize, tabulate or explain every case of a boolean condition in code you wrote or changed, for example "show me all the cases this permission check handles", "when is this feature flag rule true?" or "which inputs make this validation fail". Produces a self-contained HTML page in the CS learning site's style that builds the truth table of the user's real condition row by row and says whether it is always, never or sometimes true. Typical for access rules, feature flags, validation and guard clauses, filter predicates, and deciding which test cases a condition needs.
---

# Visualize: Truth tables (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to truth tables. The site's lesson ("Logic / Truth tables") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Truth tables`, scenario `kind` = `"truth-table"`.

## 1. Find the condition and its variables

- **Variables** are the independent booleans the condition reads: `user.isAdmin`, `flags.beta`, `cart.items.length > 0`. Two expressions that cannot vary independently (`x > 5` and `x > 3`) are not two free variables: say so, and either drop the impossible rows (mark them `dim` and note why) or pick independent ones.
- **The formula** is the condition with `!` as ¬, `&&` as ∧, `||` as ∨, and guards or "only if" read as →.
- **At most 4 variables** (16 rows). With more, tabulate the part the change touched, holding the others at the value that matters, and say so in the lead sentence.

## 2. Scenario outline (6 to 12 steps)

Columns: the variables (`input: true`, labeled with the code's names when short, or a letter and a sentence saying which is which), then each part of the condition with a connective, inner parts first, and the whole condition last. At most 8 columns: drop inner parts first, never the whole.

1. The empty table: only the input columns filled, counting in binary from all F to all T. Say how many rows and why (2ⁿ).
2. Row 1, one cell at a time: each part from the cells to its left (`change` on the cell, `focus` on the row).
3. Every later row in one step: say the assignment and the answer, in the words of the code ("a verified, banned user: denied").
4. The verdict: mark the whole condition's column `accent`, true cells `settled`, false ones `focus`. The `verdict` says tautology (always true), contradiction (never) or satisfiable in k of 2ⁿ rows.

If a row is impossible in the real program, still show it and note it; that is often the bug.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Variable | Each independent boolean input to the condition |
| Part | Each `!`, `&&`, `\|\|` sub-expression |
| Whole formula | The full condition in the `if`, `filter` or `return` |
| Counterexample | A row where a rule that should always hold is false |
| Test case | Each row is an input; the last column is the expected result |

## 4. Points to make

- **A tautology or a contradiction in code is a smell.** A condition that is always true (or never) is dead code or a bug: say which row would have needed to be different.
- **Rows are test cases.** Name the rows the existing tests cover and the ones they miss. For MC/DC coverage, point at pairs of rows that differ in one variable and in the result.
- **The table grows as 2ⁿ.** Fine for a condition, hopeless for a whole configuration: beyond a handful of variables, use a SAT solver, or prove the property instead (`visualize-formal-proofs`).
- **Valid arguments.** If the code relies on "if A then B, and A, so B", the table of (A → B) ∧ A → B shows it; if it relies on "B, so A", the table shows the counterexample row.

## Finish

Validate the page and tell the user where it is, as the guide describes.
