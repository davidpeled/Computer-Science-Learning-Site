---
name: visualize-data-flow-analysis
description: Use when the user asks to visualize or explain a data-flow analysis in code you wrote or changed, liveness, reaching definitions, available expressions, constant propagation or any fixpoint over a control-flow graph, for example "show me how the dead-code pass you added decides this store is dead", "explain why this variable is reported as possibly undefined" or "why does the analysis need several rounds". Produces a self-contained HTML page in the CS learning site's style that solves the user's real equations block by block, round by round, until nothing changes. Typical for compiler optimizers, linters and static analyzers, type narrowing, taint analysis, abstract interpreters and course assignments on optimization.
---

# Visualize: Data-flow analysis (compilation)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to data-flow analysis. The site's lesson ("Compilation / Data-flow analysis") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `215`, `{{FIELD_NAME}}` = `Compilation`, `{{CONCEPT_NAME}}` = `Data-flow analysis`, scenario `kind` = `"trace"`.

## 1. Find the analysis

Look for per-block sets or lattice values (`IN`, `OUT`, `entry`, `exit`, `state`), a transfer function per block (gen and kill, use and def, or a function that runs the block's instructions on an abstract state), a meet that combines values where paths join (union, intersection, a lattice join), and a loop that repeats until nothing changes (a `changed` flag or a worklist of blocks). Name its four parts:

| Role | What to look for in the code |
| --- | --- |
| Domain | What the sets hold: variables (liveness), definitions (reaching), expressions (available), a constant or ⊤ per variable |
| Direction | Forward (OUT from IN, along edges) or backward (IN from OUT, against them) |
| Transfer | `IN = use ∪ (OUT − def)`, `OUT = gen ∪ (IN − kill)`, or the abstract interpreter of a block |
| Meet | Union for "on some path", intersection for "on every path" |
| Initial values | Empty sets, or "everything" for an intersection analysis |
| Iteration | Round-robin order, a worklist, reverse post-order |

## 2. Pick the input

A function with one loop, 4 to 6 blocks (the table holds 12 rows), and a variable whose fact only settles after the loop's back edge is followed. Use the user's own analysis: if it is reaching definitions, label definitions `d1`, `d2`; if constant propagation, cells like `x=1, y=⊤`. Cells hold at most 18 characters.

## 3. Scenario layout

- `table` `{ "label": "Live variables", "corner": "" }` (name it after the user's analysis): one row per block, columns `use` and `def` (or `gen` and `kill`), `successors` (or `predecessors` for a forward analysis), `OUT`, `IN`. Sets written `a, i, n` or `∅`.
- `action`: `round 2: B3`, `round 3: no change`.

## 4. Scenario outline (10 to 14 steps)

1. The blocks and their edges, IN and OUT not filled.
2. The per-block sets (use and def, or gen and kill): they never change.
3. Initial values everywhere.
4. Round 1, in the analysis's order (backward analyses visit the blocks from last to first): one step per block whose sets change. The block's row `focus`, the neighbours it reads `accent`, what grew `change`. Say the equation with the real sets.
5. Round 2: the back edge brings new facts into the loop body; say which.
6. A round where nothing changes: verdict `{ "holds": true, "text": "Fixpoint after 3 rounds" }`, IN and OUT `settled`.
7. If the change uses the result, a last step that reads it: the store that is dead, the use that may be undefined.

## 5. Points to make

- **Why it ends.** The values only move one way in a finite lattice (sets only grow, or only shrink), so the loop stops.
- **Why several rounds.** Loops: a fact at the top of a loop needs the bottom, which needs the top. A good order (reverse post-order, or post-order for backward) needs fewer rounds.
- **Union versus intersection** says "on some path" versus "on every path"; using the wrong one is the classic bug.
- **Cost.** Each round is linear; the number of rounds is bounded by the loop nesting depth plus two for the common bit-vector analyses.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
