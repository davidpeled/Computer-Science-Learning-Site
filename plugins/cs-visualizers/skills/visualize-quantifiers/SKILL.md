---
name: visualize-quantifiers
description: Use when the user asks to visualize, check or explain an "every" or "some" claim in code you wrote or changed, a check over all items of a collection, or a rule with nested quantifiers, for example "show me how this every() check finds the user that breaks the rule", "what does this NOT EXISTS query actually require?" or "is this 'for each request there is a server' check right?". Produces a self-contained HTML page in the CS learning site's style that checks the user's real predicate element by element of a small real domain, with counterexamples and witnesses. Typical for every/some/all/any calls, loops with an early return, SQL EXISTS and NOT EXISTS, validation over lists, access policies, invariants, property-based tests and specifications.
---

# Visualize: Predicates and quantifiers (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to quantifiers. The site's lesson ("Logic / Predicates and quantifiers") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Predicates and quantifiers`, scenario `kind` = `"truth-table"`.

## 1. Find the domain, the predicates and the quantifiers

- **Domain**: the collection the check ranges over (`users`, `order.items`, rows of a table). Pick a small real or realistic sample (at most 16 elements, ideally 4 to 6) that includes the interesting case: the counterexample or the witness.
- **Predicates**: the boolean functions of one element (`isAdmin(u)`, `item.inStock`) or of two (`reviewed(y, x)`, a join).
- **Quantifiers**: `every`/`all`/a loop that returns false on the first failure is ∀; `some`/`any`/`find`/`includes`/`EXISTS` is ∃; `NOT EXISTS (… WHERE NOT …)` is ∀. Watch for the shape inside: ∀ usually wraps an → (`every(u => !u.admin || u.mfa)`), ∃ an ∧.
- **Nested**: a loop inside a loop, `every(x => some(y => …))`, or a correlated subquery. Write the order of the quantifiers explicitly.

## 2. Scenario outline

### One quantifier (5 to 10 steps)

Columns: `x` (`input: true`, the element's short name as text, at most 6 characters), one column per predicate, and the formula under the quantifier last (`"Admin(x) → Mfa(x)"`, `accent`). Leave the last column `null` until a row is checked.

1. The claim as a formula and in the code's words, and the domain.
2. One step per element in the code's order: fill its last cell, `focus` the row, and mark the element and its result `settled` when it passes. For a non-admin under an implication, say why it passes anyway.
3. ∀: at the first failure, mark that element and its result `change`, the unchecked rows `dim`, and stop with `verdict` "False: … is a counterexample". If none fails, "True for every x". ∃: stop at the first witness instead.
4. If useful, end with the negation: ¬∀x F ≡ ∃x ¬F, and the counterexample is its witness.

### Nested quantifiers (8 to 12 steps)

A grid: rows are x, columns are the values of y (at most 7), cells are the relation, `"noteLabel"` for the per-row answer. Check ∀x ∃y row by row (one `settled` witness per row, noted), then ∃y ∀x column by column (a `focus` column, its gaps `change`), and give each its verdict. Say plainly which order the code implements and which one the requirement meant.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Domain | The array, set, table or range iterated over |
| Predicate | The callback or `WHERE` condition |
| ∀ | `every`, `all`, a loop returning false early, `NOT EXISTS … NOT` |
| ∃ | `some`, `any`, `find`, `includes`, `EXISTS` |
| Counterexample / witness | The element the early return stops at |
| Quantifier order | Which loop is outside, which is inside |

## 4. Points to make

- **Empty domains.** `[].every(f)` is true and `[].some(f)` is false. Say whether an empty collection should pass the user's check.
- **→ under ∀, ∧ under ∃.** `every(u => u.admin && u.mfa)` says everyone is an admin; it is a common bug when "every admin has MFA" was meant.
- **Negation flips the quantifier.** The error message for a failed ∀ should name the counterexample, which is what ∃x ¬F finds.
- **Order of quantifiers.** ∃y ∀x implies ∀x ∃y, never the other way. "Each job has a worker" is not "one worker takes every job".
- **Infinite or huge domains** cannot be checked by a loop: property-based tests sample them, provers reason about them, and some claims are undecidable.

## Finish

Validate the page and tell the user where it is, as the guide describes.
