---
name: visualize-dynamic-programming
description: Use when the user asks to visualize, animate or explain step by step how dynamic programming works in code you wrote or changed, for example "show me how the knapsack you wrote fills its table", "animate the DP array", or "why does this beat the greedy version". Produces a self-contained HTML page in the CS learning site's style that plays a one-row DP table filling up, each cell built from smaller answers already known, tied to the user's real code. Typical for 0/1 and unbounded knapsack, budget or resource allocation, coin change, counting ways, edit distance and longest common subsequence, and any memoized recursion or bottom-up table.
---

# Visualize: Dynamic programming, with the knapsack problem (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to dynamic programming. The site's lesson ("Algorithms / Dynamic programming") is the reference for the idea itself; it tells it with the 0/1 knapsack.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Dynamic programming`, scenario `kind` = `"array"` (bars, the default view): one bar per cell of the table.

## 1. Confirm it is really dynamic programming

Look for all of these:

- A **table** of answers to smaller versions of the problem: an array or matrix (`dp`, `best`, `memo`, `table`), or a cache in front of a recursive function (memoization).
- A **recurrence**: each cell is computed from cells that are already filled (`dp[w] = max(dp[w], dp[w - weight] + value)`, `dp[i][j] = dp[i-1][j-1] + 1`).
- A fixed **order of filling**, so every cell a cell needs is ready first, and an answer read from one cell at the end.

It is probably something else when:

- the code makes one choice per step and never revisits it (sort by a ratio, take while it fits): that is **greedy** (use `visualize-greedy-algorithm`). Say whether greedy is correct for this problem; if the code is greedy on a 0/1 knapsack, it can be wrong,
- the code tries every combination with recursion and no cache: that is plain **backtracking**. Say a cache would make it dynamic programming,
- the "table" is a cache of unrelated results (HTTP responses, computed values): that is memoization for speed, not a recurrence.

Name the variant: **0/1 knapsack** (each item once; the inner loop runs **down**), **unbounded** (items reusable; the loop runs **up**), coin change (fewest coins or number of ways), or a 2-D table (edit distance, LCS). For a 2-D table, draw one row at a time and say which row it is.

## 2. Pick the sample input

Use the user's real items (or ones shaped like them) and a small capacity, so the table has 6 to 10 cells. For a knapsack, choose items where **greedy by value per weight is wrong** (the best answer leaves out the item with the best ratio), so the page shows why the table is needed. Say in the lead sentence what a cell means **in this code** (the best value for a bag of size w, the fewest coins for amount a).

## 3. Record the run

Trace the user's real code. Item `id`s are the cells and never move; a cell's `value` is its current answer. Set `range` to the cells the current pass can change, so the others are dimmed.

1. The empty table (all 0, or the base cases), with what a cell means.
2. **Start a pass** (one item, one coin, one row): name it and the cells it can affect.
3. **One step per cell** in the code's order: the cell being decided `change` if it improved, `focus` if not; the smaller cell it builds on `accent`; pointers `w` and `w-<weight>` (or the user's names). The caption shows both options with numbers: keep `5`, or `1 + 4 = 5`.
4. If the first pass sets many cells the same way, show two and summarize the rest in one step.
5. The finished table: all cells `settled`, the answer cell `accent`, and **which items** make up the answer.

Point each step's `line` at the table setup, the loops, the line that computes the option and the comparison.

## 4. What to say about the code

Name the table and what one cell means here. Say why the loop runs in its direction (down for each-item-once, up for reusable items) and what would break if it were reversed. If the code memoizes a recursion instead of filling a table, say it computes the same cells on demand. If the code does not record **which** items were chosen, say how it could (a parallel table of choices).

## 5. Cost to mention

O(n × W) time for n items and capacity W, and O(W) memory with one row (O(n × W) for the full 2-D table). That beats 2ⁿ subsets, but it grows with the size of W itself, so a huge capacity makes a huge table. Compare with the greedy answer on the sample: faster, and wrong.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
