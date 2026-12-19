---
name: visualize-propositional-logic
description: Use when the user asks to visualize, diagram or explain how a boolean condition in code you wrote or changed is evaluated, for example "show me how the access check you added decides", "walk me through this if condition" or "which part of this feature flag rule makes it true". Produces a self-contained HTML page in the CS learning site's style that draws the user's real condition as a formula tree and evaluates it bottom up for one real input. Typical for permission and access checks, feature flag and rollout rules, validation guards, filter predicates, early returns with several && and ||, and rule engines.
---

# Visualize: Propositions and connectives (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to evaluating a condition. The site's lesson ("Logic / Propositions and connectives") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Propositions and connectives`, scenario `kind` = `"tree"`.

## 1. Find the formula in the code

- **The propositions.** Each boolean the condition reads is a variable: a field (`user.isAdmin`), a call (`hasRole("owner")`), a comparison (`age >= 18`). Give each a short name of at most 6 characters for the tree (`admin`, `owner`, `adult`) and say in the first caption which name stands for which expression.
- **The connectives.** `!` is ¬, `&&` is ∧, `||` is ∨. An `if (a) return b` chain, a guard clause or `a ? b : false` is often an implication or an ∧ in disguise: write the formula it computes, and say so. `===` between two booleans is ↔.
- **The shape.** Brackets and precedence decide the tree: `a || b && c` is `a ∨ (b ∧ c)`. If the code relies on precedence without brackets, point it out.
- **The input.** Pick one real case the user cares about (the one from the bug report, the test that was added, the user type the change was for).

It is probably something else when the question is whether two conditions are the same (`visualize-normal-forms`), or which inputs make a condition true at all (`visualize-truth-tables`).

## 2. Scenario outline (8 to 14 steps)

Draw the formula as a tree: the connective done last is the root, operands are children in source order, `¬` has one child. Labels are the symbols (`∧`, `∨`, `¬`, `→`) and the short names. At most 16 nodes and 7 leaves; if the condition is bigger, draw the part that decides the case and say what you left out.

1. The whole tree, the input written in the caption (`admin = F, owner = T, locked = F`). Point `line` at the condition.
2. The walker enters the root (`focus`), then waits (`accent`) while its children are worked out.
3. A leaf: look up its value (`change`, badge `T` or `F`), then `settled`.
4. A connective whose children are done: its value from theirs (`change`, badge), with the reason in words ("F ∨ T is T: the right side is true").
5. Repeat up the tree, in post-order. Use `visited` with `strip` `"Done"` for the order nodes finish.
6. The root's value is the answer, in words: "the request is allowed".

If the code short-circuits (`&&` with a false left side, `||` with a true one), add a step that marks the skipped subtree `dim` and says the right side is never evaluated, and why that matters here (a null check, a costly call).

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Proposition | Each boolean read: a field, a call, a comparison |
| Connective | `!`, `&&`, `\|\|`, `===` on booleans, a ternary that returns booleans |
| Grouping | Brackets, or the precedence the code relies on |
| Implication | A guard (`if (!a) return true`), `!a \|\| b`, "only if" in a comment |
| Short-circuit | A right side that is only safe because the left side was checked |

## 4. Points to make

- **Implication is the surprising one.** `a → b` is true whenever `a` is false. A rule like "admins must have 2FA" is satisfied by every non-admin. Say whether the user's rule meant that.
- **Name the parts.** A condition with more than three operators reads better as named booleans (`const canEdit = …`). Suggest it if the code would gain from it, without changing their code.
- **Short-circuiting changes cost and safety, not the value.** If an operand has side effects or is expensive, its position matters.
- **Precedence bugs.** `a || b && c` is `a || (b && c)`. If the intended meaning was `(a || b) && c`, the tree makes it visible.

## Finish

Validate the page and tell the user where it is, as the guide describes.
