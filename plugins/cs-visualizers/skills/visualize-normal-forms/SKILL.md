---
name: visualize-normal-forms
description: Use when the user asks to visualize, check or explain a rewrite of a boolean condition in code you wrote or changed, or its normal form, for example "prove the condition you refactored still means the same thing", "show me why this De Morgan rewrite is safe" or "turn this rule into CNF for the solver". Produces a self-contained HTML page in the CS learning site's style that compares the old and new conditions row by row in one truth table, or reads the user's condition off its table as DNF or CNF. Typical for refactored if conditions and guard clauses, simplified feature-flag rules, negated SQL WHERE clauses, query and filter optimizers, and code that builds clauses for a SAT or SMT solver.
---

# Visualize: Equivalence and normal forms (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to equivalence and normal forms. The site's lesson ("Logic / Equivalence and normal forms") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Equivalence and normal forms`, scenario `kind` = `"truth-table"`. `examples/truth-table.html` is a finished page of story A.

## 1. Find the two conditions, or the one to normalize

Decide which story the page tells:

- **Story A: is the rewrite equivalent?** The diff replaced a condition with another (`!(a && b)` with `!a || !b`, nested `if`s with `&&`, an early return with its negation). The two conditions are the two formulas. Use the same variables for both, named after the booleans the code reads.
- **Story B: a normal form.** The code builds or needs a fixed shape: clauses for a solver (CNF, an array of arrays of literals), a rule table where each line is one case (DNF), or a condition in negation normal form for a query builder.

## 2. Scenario outline

### Story A: compare row by row (6 to 10 steps)

Columns: the variables, the parts of the old condition, the parts of the new one, each whole condition last in its group, at most 8 (keep the two whole conditions). Mark the two whole columns `accent` in every step.

1. The table with only the input columns: "same answer for every input?", and how many rows.
2. One step per row: fill it, `focus` the row, and mark the two compared cells `settled` when they agree.
3. If a row disagrees: mark both cells `change`, give the `verdict` `{ "holds": false, "text": "Not equivalent: they differ in row k" }`, and stop. Say which real input that row is and what each version does with it. One counterexample is enough.
4. If every row agrees: `verdict` "Equivalent", and name the law that explains it (De Morgan, double negation, distribution, absorption, contrapositive).

### Story B: read DNF or CNF off the table (8 to 12 steps)

Set `"noteLabel": "Reads as"`. The whole condition's column is `accent`.

1. The finished table.
2. DNF: for each true row, `focus` it and note its term (`"¬p ∧ q ∧ r"`); rows that add nothing are `dim`. Then join the terms with ∨.
3. CNF: for each false row, `focus` it and note its clause, every literal flipped (`"p ∨ ¬q ∨ r"`). Then join with ∧.
4. Compare with the form the code builds, and say whether it is the same or shorter.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Old and new condition | The removed and added lines in the diff |
| Law | The rewrite step: moving a `!` inside, merging nested `if`s, factoring out a shared `&&` |
| Literal | A boolean or its negation |
| Clause | An "or" of literals: an inner array in a solver's input |
| Term | An "and" of literals: one line of a rule table |

## 4. Points to make

- **De Morgan is the one people get wrong.** `!(a && b)` is `!a || !b`, not `!a && !b`. If the code had that bug, the counterexample row is the input that showed it.
- **Equivalent for booleans, not always in the language.** With side effects or `null`/`undefined` operands, `&&` and `||` return operands, not booleans, and evaluation order matters. Say whether that applies.
- **CNF can blow up.** Distributing ∨ over ∧ can double the size per step. Code that feeds a solver should use the Tseitin encoding (a fresh variable per part) instead.
- **Read-off forms are rarely minimal.** For a smaller form, merge rows that differ in one variable (that is what Karnaugh maps do).

## Finish

Validate the page and tell the user where it is, as the guide describes.
