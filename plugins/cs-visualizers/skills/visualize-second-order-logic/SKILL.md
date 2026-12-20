---
name: visualize-second-order-logic
description: Use when the user asks to visualize or explain a closure, reachability or "smallest set such that" computation in code you wrote or changed, or the typed (many-sorted) structure of a specification, for example "show me how the dependency resolver you added finds everything this package needs", "why does the mark phase reach these objects and not those?" or "how do these typed constraints translate for the solver?". Produces a self-contained HTML page in the CS learning site's style that grows the smallest set closed under the user's real relation, edge by edge, and reads reachability off it as a second-order statement, with the element outside the set as the counterexample. Typical for graph reachability and connectivity checks, dependency and import resolution, garbage collector marking, recursive queries and transitive closures, taint and data-flow analysis, and SMT or specification languages with sorts.
---

# Visualize: Many-sorted and second-order logic (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to set quantifiers and sorts. The site's lesson ("Logic / Many-sorted and second-order logic") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Many-sorted and second-order logic`, scenario `kind` = `"graph"`.

## 1. Find the relation, the seed and the question

- **The relation E**: what links two elements (depends on, references, calls, flows to). The renderer draws undirected edges; if E has a direction that matters, say so in the first caption.
- **The seed**: where the closure starts (the root package, the GC roots, the tainted input).
- **The question**: is b in the closure (reachable, needed, live, tainted)? Write it as the second-order sentence: every set X that holds the seed and is closed under E holds b.
- **Sorts**: if the code mixes kinds of things (users and groups, packages and versions), name the sorts and say which places of each relation take which sort.

## 2. Scenario outline (5 to 12 steps)

Draw the elements (at most 8, labels of at most 3 characters) and the relation's edges. Mark the target `accent` from the start. `strip` = `"In X"`.

1. The question, the sentence with ∀X, and why first-order logic alone cannot say it.
2. The seed joins X (`change`, then `settled`).
3. One step per element added, in the order the code adds it: the element and the edge that forced it are `change`, earlier members `settled`. The caption says "u is in X and the edge u–v leaves it, so a closed X must hold v".
4. The end: X is closed. If the target is in it, it is reachable (every closed set contains this smallest one). If not, mark it `change` and the others outside `dim`: X itself is the counterexample to the ∀X.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| X | The visited set, the worklist's results, the marked set |
| Closed under E | The loop that adds neighbours until nothing changes |
| Seed | The roots, the start node, the initial facts |
| Counterexample set | The final visited set when the target is missing |
| Sorts | Distinct entity types in one relation |

## 4. Points to make

- **Closure is second-order.** No first-order formula says "reachable" in every graph; code computes it with a loop to a fixpoint.
- **The smallest closed set is enough.** Every closed set containing the seed contains it, so checking one set decides a statement about all sets.
- **Power has a price.** Second-order logic is not complete or compact, and checking "for every subset" directly is exponential; the closure loop is the efficient special case.
- **Sorts are types.** They catch mixed-up arguments early and translate back into plain predicates.

## Finish

Validate the page and tell the user where it is, as the guide describes.
