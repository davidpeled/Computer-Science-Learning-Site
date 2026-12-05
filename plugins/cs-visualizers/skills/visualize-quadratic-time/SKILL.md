---
name: visualize-quadratic-time
description: Use when the user asks to visualize, explain or prove the quadratic-time (O(n²)) cost of code you wrote or changed, for example "why does the import get so slow on big files?", "show me that the duplicate check you wrote is O(n²)", or "visualize the cost of these nested loops". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for nested loops over the same data, all-pairs comparisons, includes/indexOf/remove inside a loop, simple sorts (bubble, insertion, selection) and repeated string or array copying in a loop.
---

# Visualize: Quadratic time O(n²) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to quadratic time. The site's lesson ("Complexity / Quadratic time O(n²)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Quadratic time O(n²)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for work done for every **pair** of items:

- two nested loops over the same collection (`for i` / `for j`, often `j = i + 1`),
- one loop with a hidden linear call inside: `includes`, `indexOf`, `find`, `filter`, `splice`, `shift`, `remove`, `slice`, `[...array, x]` or string `+=` that copies,
- simple sorts: bubble, insertion, selection.

It is **not** O(n²) when the inner loop runs a fixed number of times or over a different, small collection (that is O(n·m); name both variables), or when the inner loop's range shrinks by half each time (O(n log n) or less). Three nested loops over the same data are O(n³): use this skill and say "cubic".

## 2. Choose the unit and the sizes

Count the operation in the innermost loop (a comparison). The grid is the **n × n grid of pairs**: cells the code compares are labeled (`"1-2"`, or two letters) and fill as `focus` then `settled`; cells it never compares (the diagonal and below, when `j` starts at `i + 1`) are `dim`. Use the worst case (no early return). First run n = 4 (6 comparisons, one step each), then 6 and 8 in one step each, then 16 with empty `cells` ("too many to draw").

## 3. Scenario outline

1. The empty pair grid, with the outer loop line.
2. One step per comparison for the first run, `line` on the comparison; say when the outer loop moves on.
3. The run's dot.
4. Bigger runs, one step each; at the doubling, say "about four times the work".
5. The exact count curve (`n(n−1)/2` as `[{ "fn": "n^2", "coef": 0.5 }, { "fn": "n", "coef": -0.5 }]`) in `settled`, then `n²` in `accent` (constants dropped), then `n` in `dim`.

## 4. Cost to mention

Give the real sizes this code will see and what n² means there (10,000 rows: about 50 million comparisons). Name the way out that fits this code, with its price: a hash set or map of seen items (O(n) time, O(n) memory), sorting first and comparing neighbors (O(n log n) time), or an index built once. If n is guaranteed small, say that O(n²) is fine here.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
