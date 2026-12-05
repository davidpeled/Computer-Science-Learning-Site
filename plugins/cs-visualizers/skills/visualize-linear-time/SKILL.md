---
name: visualize-linear-time
description: Use when the user asks to visualize, explain or prove the linear-time (O(n)) cost of code you wrote or changed, for example "show me that this pass over the orders is O(n)", "why does the export take twice as long for twice the rows?", or "visualize the cost of the loop you wrote". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for one loop over the input, sum/min/max/count, map and filter, scanning an unsorted list, or building a hash map in one pass.
---

# Visualize: Linear time O(n) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to linear time. The site's lesson ("Complexity / Linear time O(n)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Linear time O(n)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for one pass over the input, or a fixed number of passes, with O(1) work per item: `for`/`forEach`/`map`/`filter`/`reduce` over the input, reading a stream once, building a hash map or set in one pass.

It is **not** O(n) when:

- the body of the loop hides another walk over the input: `includes`, `indexOf`, `find`, `splice`, `shift`, `slice`, `Object.keys` per item, or string building that copies each time. Then it is O(n²): use the quadratic-time skill,
- the loop variable doubles or halves: that is O(log n),
- the loop runs over something other than n (the number of distinct values, a fixed alphabet): name the real variable.

Two passes in a row are still O(n) (2n); say so.

## 2. Choose the unit and the sizes

Count iterations, or the operation inside the loop that the code exists for (a comparison, an addition). The grid shows **the input** with its real values as labels for the first run (6 to 8 items): the current item `focus`, done items `settled`, a "best so far" item `accent`. Then sizes that double, such as 12, 24, 48 (cols up to 16), as all-`settled` grids.

## 3. Scenario outline

1. The first input, nothing looked at.
2. One step per item with `line` on the work in the loop, saying what the code learns from it.
3. The run's dot, and why the code could not stop earlier (if it could, say which input lets it).
4. Bigger runs, one step each: twice the input, twice the work.
5. The `n` curve in `accent`, then `log n` and `n²` in `dim` on either side.

## 4. Cost to mention

When every item can change the answer, O(n) is optimal: no algorithm can skip items. Mention the constant per item if it is large (I/O, a network call per item, an allocation per item). If this pass replaced a nested loop, say what it bought (from O(n²)) and what it cost (often O(n) memory for a set or map).

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
