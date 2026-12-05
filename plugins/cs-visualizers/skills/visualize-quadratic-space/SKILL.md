---
name: visualize-quadratic-space
description: Use when the user asks to visualize, explain or prove the memory use (O(n²) space) of code you wrote or changed, for example "why does the distance matrix eat all the memory?", "show me how big this DP table gets", or "visualize the memory of the adjacency matrix you built". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, shows its extra memory cell by cell and plots the peak of each run against the complexity classes, tied to the user's real code. Typical for distance or similarity matrices, adjacency matrices, dynamic programming tables over two sequences (edit distance, LCS, diff), and grids with n cells per side.
---

# Visualize: Quadratic memory O(n²) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to quadratic space. The site's lesson ("Complexity / Quadratic memory O(n²)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Quadratic memory O(n²)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for a table with a row and a column per item: `Array(n).fill().map(() => Array(n))`, a nested loop that pushes into `table[i]`, a `Map` keyed by pairs, a DP table `dp[i][j]` over two inputs (then it is O(n·m): name both).

It is **not** O(n²) when only the pairs that exist are stored (an adjacency list is O(n + edges)), or when only the last row or two of a DP table are kept (O(n)); say whether this code could do that.

## 2. Choose the unit and the sizes

One grid cell per **slot** of the table, laid out as the table itself (`cols` = n), labeled with its value when it fits (at most 4 characters). The row just filled is `change`, earlier rows `accent`. First run n = 4 (16 slots, one step per row), then 6 and 8 (36, 64 slots), then 16 with empty `cells` ("too many to draw").

## 3. Scenario outline

1. The empty table and what it is for, `line` on its creation.
2. One step per row, `line` on the line that fills a slot.
3. The run's dot: n × n.
4. Bigger runs: twice the items, four times the memory.
5. `n²` in `accent`, `n` in `dim` (what storing the items alone takes).

## 4. Trade-offs to cover

Give the size at the user's real n in bytes (100,000 items of 8-byte numbers: 80 GB). Storing half of a symmetric table halves it but stays O(n²). Name the way out that fits: store only existing pairs, keep only the rows still needed, or compute a pair when asked. Filling the table also takes O(n²) time.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
