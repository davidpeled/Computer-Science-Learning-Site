---
name: visualize-definability
description: Use when the user asks which records a filter, query or rule in code you wrote or changed can single out, or why it cannot tell two records apart, for example "show me which nodes the selector you added matches", "why can't this query pick out just the first admin?" or "can a plain SQL query check that the graph is connected?". Produces a self-contained HTML page in the CS learning site's style that evaluates the user's real conditions on every element of a small structure, shows the set each one defines, and uses a symmetry of the data (an automorphism) to prove that some set cannot be defined by any condition. Typical for query and filter builders, CSS and XPath selectors, access rules over attributes, deduplication and identity questions, schema design (when an id is needed), and questions about what SQL can express without recursion.
---

# Visualize: Definability (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to definability. The site's lesson ("Logic / Definability") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Definability`, scenario `kind` = `"truth-table"`.

## 1. Find the structure, the conditions and the symmetry

- **The structure**: a small real sample of the data (at most 16 elements, ideally 4 to 6), with the relations the conditions can read (edges, attributes, membership).
- **The conditions**: each filter, selector or rule is a formula φ(x) with one free variable; the rows it returns are the set it defines. Name each with at most 18 characters (`Admin(x)`, `NoParent(x)`).
- **The symmetry**: a renaming of the elements that keeps every relation (two users with identical attributes, mirror-image nodes in a tree). Check it really keeps every relation the conditions can see.
- **The set in question**: the one the user wants and cannot get (one of two identical records), or the property no plain query expresses (connected, even, reachable).

## 2. Scenario outline (5 to 9 steps)

Columns: `x` (`input: true`), one column per condition, `σ(x)` (the symmetry, as text), and the set in question (`"x = a"` or its condition).

1. The structure and the question: which sets can a condition define?
2. One step per condition: fill its column (`focus` the title), mark the true cells `settled`, and name the set it defines.
3. The symmetry: fill `σ(x)`, mark the rows it moves `accent`, and say why every relation is kept.
4. The check: rows that σ swaps agree in every condition's column; every defined set is mapped onto itself.
5. The set in question: if σ maps one of its elements outside it, mark both cells `change` and give the `verdict` "… is not definable". Say what would make it definable (an id, a constant, an order).

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Formula φ(x) | A `WHERE` clause, a filter callback, a selector |
| Defined set | The rows or nodes it returns |
| Automorphism | Records the code cannot tell apart; a mirror or rotation of the data |
| Constant | An id, a primary key, a fixed name that breaks the symmetry |

## 4. Points to make

- **A condition cannot split what the data cannot tell apart.** Symmetric records always get the same answer.
- **Ids exist to break symmetry.** If two records must be treated differently, the data needs a field that distinguishes them.
- **Some properties need recursion.** Connectivity, reachability and parity are not expressible in first-order queries (plain SQL without recursion); a fixpoint or a loop is required.
- **Definable is not decidable.** In rich structures (arithmetic), formulas define sets no program computes.

## Finish

Validate the page and tell the user where it is, as the guide describes.
