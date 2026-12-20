---
name: visualize-compactness
description: Use when the user asks to visualize or explain how code you wrote or changed searches a large or unbounded set of constraints by extending a partial assignment step by step, or why a conflict always comes from finitely many constraints, for example "show me how the scheduler you added prunes impossible slots", "why does this stream of constraints have no solution?" or "which constraints conflict?". Produces a self-contained HTML page in the CS learning site's style that grows the tree of partial assignments for the user's real constraints, kills each branch at the constraint it breaks, and follows the branch that survives. Typical for backtracking and constraint solvers, schedulers and calendars, incremental validators over streams, configuration checkers, and code that reports an unsatisfiable core.
---

# Visualize: Compactness (logic)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to compactness. The site's lesson ("Logic / Compactness") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `130`, `{{FIELD_NAME}}` = `Logic`, `{{CONCEPT_NAME}}` = `Compactness`, scenario `kind` = `"tree"`.

## 1. Find the constraints and the order of the variables

- **The variables**: the choices the code makes one at a time (slot 1, slot 2, …; the color of vertex 1, 2, …). Name them `p1`, `p2`, … or with short names of at most 3 characters, so a node reads `p2=T` (at most 6 characters).
- **The constraints**: each one only mentions a few variables. A constraint is *decided* once all of its variables have values; that is when it can kill a branch.
- **The unbounded part**: a constraint family that goes on forever (every pair of neighbours, every day of a recurring schedule). Show its first few members and say the rest follow the same pattern.

## 2. Scenario outline (8 to 16 steps)

The tree of the search, built from the run: the root (`"start"`), then one level per variable, true on the left. Only live nodes have children; a dead node is a leaf. `strip` = `"Alive"`. At most 16 nodes and 7 leaves, so usually 3 levels.

1. The constraints, the unbounded family, and why no table can hold them all; every node except the root in `hidden`.
2. One step per node, in the order the code reaches them (level by level): reveal it. A node that breaks a decided constraint is `change` with the badge `"✗"`, and the caption names the constraint. A live node is `settled` and joins `visited`. When a level is done, say that the constraints over those variables are satisfiable together.
3. The payoff: every level has a live branch, the tree branches finitely, so (König's lemma) a branch never dies, and it is a solution for every constraint at once. If a level has no live node, a finite set of constraints already conflicts: name that core.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Partial assignment | The state of a backtracking search, a prefix of a schedule |
| Decided constraint | A check that runs once all of its inputs are known |
| Dead branch | `continue`, `return false`, a backtrack |
| Live level | The candidates kept after one more variable is set |
| Finite core | The constraints the solver reports as conflicting |

## 4. Points to make

- **Every conflict is finite.** If the constraints cannot all hold, a finite subset already fails; a good error message names it (an unsatisfiable core).
- **Pruning early is the whole speed-up.** Check a constraint as soon as it is decided, not at the end.
- **Existence is not an algorithm.** Compactness guarantees a solution exists; finding one, or deciding it in general for an unbounded set, can be undecidable.

## Finish

Validate the page and tell the user where it is, as the guide describes.
