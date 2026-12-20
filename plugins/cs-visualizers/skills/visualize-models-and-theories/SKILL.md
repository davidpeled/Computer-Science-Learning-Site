---
name: visualize-models-and-theories
description: Use when the user asks to visualize or explain whether concrete data satisfies a set of constraints or invariants that code you wrote or changed defines or checks, for example "show me how the validator you added decides this org chart is valid", "which rule does this dependency graph break?" or "do these constraints already guarantee there's always an owner?". Produces a self-contained HTML page in the CS learning site's style that treats the constraints as a theory and the user's real data as a structure, checks each axiom with a witness for every ∃ and stops at the counterexample, and compares a few candidate structures in a table. Typical for schema and integrity constraints, graph invariants (no cycles, no isolated nodes), access-control and org-structure rules, configuration validators, Alloy or SMT models, and property-based tests.
---

# Visualize: Theories and their models (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to theories and models. The site's lesson ("Logic / Theories and their models") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Theories and their models`, scenario `kind` = `"graph"` when the data is a relation between elements, `"truth-table"` for comparing structures.

## 1. Find the theory and the structure

- **Signature**: the relations and constants the constraints talk about (`reportsTo`, `dependsOn`, `owner`).
- **Theory**: each constraint as a sentence. Write the quantifiers out: "every team has an owner" is ∀t ∃u Owner(u, t); "no cycles of length 2" is ¬∃x ∃y (D(x, y) ∧ D(y, x)).
- **Structure**: the user's real data: its elements are the domain (at most 8 for a graph, labels of at most 3 characters), and the facts say which relations hold.
- **The check**: usually one loop per quantifier; an inner `find` is the search for a witness.

## 2. Scenario outline

### One structure against the theory (a graph, 6 to 14 steps)

Draw the structure: one node per element, one edge per pair in the relation (the renderer draws undirected edges: say so when the relation has a direction, or use the table instead).

1. The theory in words and as formulas, and the structure.
2. For a ∀∃ axiom: one step per element, `focus` it, mark the witness `accent` and the edge that proves it `settled`, badge the element with its witness (`"y=b"`). An element with no witness is `change`: the axiom fails.
3. For a ¬∃ axiom: one step per candidate (an edge, a pair), until a forbidden pattern is found (`change` on its nodes and edges) or none is.
4. The verdict in the caption: a model, or the axiom that fails and its counterexample.

### Several candidate structures (a table, one static frame or a few steps)

Columns: `Structure` (`input: true`, a short name), one column per axiom, `Model of T`; `"noteLabel": "What it is"`. Mark a false axiom `change` and a model `settled`, and give the `verdict` "Models of T: …".

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Signature | The entities and relations the rules mention |
| Axiom | One validation rule, one constraint, one invariant |
| Structure | The data instance being validated |
| Witness | The element an inner `find` or `some` returns |
| Counterexample | The element, pair or pattern the check reports |

## 4. Points to make

- **One model refutes a consequence.** To show the constraints do not guarantee something, show one valid instance where it fails.
- **Consequences hold in every model**, not just the one in the database today; by completeness, they are exactly what the constraints prove.
- **Finite data, finite loops.** Checking a structure is easy when it is finite; reasoning about all possible structures is not (that is the job of a solver).
- **Isomorphic structures agree.** Renaming the elements never changes which constraints hold.

## Finish

Validate the page and tell the user where it is, as the guide describes.
