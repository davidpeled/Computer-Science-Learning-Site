---
name: visualize-predicate-proofs
description: Use when the user asks to visualize or explain a substitution, an inlining or a rewrite with bound variables in code you wrote or changed, or a "for every x" argument the code relies on, for example "show me why the inliner you added renames this variable", "can this macro capture a name?" or "walk me through why this rule holds for every user". Produces a self-contained HTML page in the CS learning site's style that walks the user's real expression as a tree, replacing the free occurrences of a variable and stopping where a binder would capture the replacement, or checks a short argument with quantifiers line by line. Typical for compilers and inliners, macro expanders and template engines, query rewriters with correlated subqueries, symbolic math and lambda-calculus code, and specification or invariant proofs.
---

# Visualize: Proofs with quantifiers (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to substitution and proofs with quantifiers. The site's lesson ("Logic / Proofs with quantifiers") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Proofs with quantifiers`, scenario `kind` = `"tree"` for substitution, `"truth-table"` for a proof.

## 1. Find the binders, the variable and the term

- **Binders**: whatever introduces a local name: a quantifier, a lambda or arrow function parameter, a `let`, a loop variable, a subquery alias, a macro's local. Each is an inner node labelled with its variable (`∃y`, `λy`, `let y`, at most 6 characters).
- **The variable x** being replaced (a parameter being inlined, a template placeholder) and **the term t** put in its place (the argument expression).
- **Free and bound occurrences**: an occurrence of x under a binder of x is bound and must not change. A variable of t that lands under a binder of the same name is *captured*.

## 2. Scenario outline

### Substitution (a tree, 6 to 12 steps)

The expression as a tree (at most 16 nodes, 7 leaves): operators and binders inside, variables and constants as leaves.

1. The expression, x and t, and why the substitution happens (the inlining, the instance of a rule).
2. Walk the tree in the order the code does. At a binder, mark it `accent` (it stays marked below) and say which name it binds. At a free x, replace it: set `labels` for that node to t and mark it `settled`.
3. If t's variable is bound by a binder above a free x, mark that leaf `change` and stop: show the capture and what the expression would wrongly mean. Then show the fix (rename the bound variable) if the code does it.
4. Otherwise end on the result.

### A proof with quantifiers (a table, 6 to 12 steps)

As in `visualize-formal-proofs`: columns `#` and `Rule` (`Hyp`, `A4`, `MP 1,2`, `Gen 7`), `"noteLabel": "Formula"` (at most 24 characters; write one-place predicates packed, `Px`). For A4, say which term replaces the variable; for Gen, say why the variable is arbitrary (free in no hypothesis).

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Binder | Quantifiers, lambdas, `let`, loop variables, aliases |
| Free occurrence | A use of the name not under its own binder |
| Term t | The argument, the value being inlined |
| Capture check | A "fresh name" or renaming step, a hygiene check |
| Arbitrary element | A function's parameter in a proof "for every x" |

## 4. Points to make

- **Only free occurrences change.** An x under its own binder is a different x.
- **Capture changes meaning silently.** The rewritten code compiles and runs, and computes something else. Rename bound variables to fresh names first (capture-avoiding substitution).
- **Generalization needs an arbitrary element.** A rule shown for "a user" holds for all users only if nothing special about that user was used.
- **First-order validity is undecidable.** Tools that must always answer restrict themselves to decidable fragments.

## Finish

Validate the page and tell the user where it is, as the guide describes.
