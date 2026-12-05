---
name: visualize-linearithmic-time
description: Use when the user asks to visualize, explain or prove the O(n log n) cost of code you wrote or changed, for example "show me why sorting the rows is n log n", "visualize the cost of the merge you wrote", or "why is my divide-and-conquer O(n log n) and not O(n²)?". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for merge sort, heapsort, quicksort on average, a call to a library sort, n heap or balanced-tree operations, and divide and conquer with a linear combine step.
---

# Visualize: Linearithmic time O(n log n) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to linearithmic time. The site's lesson ("Complexity / Linearithmic time O(n log n)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Linearithmic time O(n log n)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for one of:

- **Divide and conquer** that splits the input into halves (or any constant fractions), recurses into all parts, and combines them in linear time (`merge`, a partition pass). That gives log n levels of O(n) work.
- **A library sort** (`sort`, `sorted`, `Array.prototype.sort`, `Collections.sort`), which is O(n log n). The user's code then costs at least that.
- **n operations of O(log n) each**: n pushes into a heap, n inserts into a balanced tree, n binary searches.

It is **not** O(n log n) when the split is lopsided (quicksort on already sorted input with a first-element pivot: O(n²); say whether this code can hit that) or when the combine step is quadratic.

## 2. Choose the unit and the sizes

Count the moves or comparisons of the combine step. The grid shows **levels**: the first row is the input with its values as labels, then one row per level (n cells each), showing the array after that level of merging, so sorted runs visibly grow. Use 8 items for the first run (32 cells). Then 16 (4 levels, 64 cells unlabeled) and 32 (too many to draw: empty `cells`, count in the title). For n heap or tree operations, use one row per operation instead, with log n cells each.

## 3. Scenario outline

1. The input row; the caption says how many times it halves (log n levels).
2. One step per merge (or per level for big inputs), filling that row's cells with `change`, then `settled`; `line` on the combine loop.
3. The run's dot: levels × n.
4. Bigger runs, one step each: doubling n doubles the work and adds one level.
5. `n log n` in `accent`, with `n` and `n²` in `dim`.

## 4. Cost to mention

n log n is close to linear in practice (a million items: about 20 million steps) and far below n² (a trillion). Comparison sorts cannot do better in general. Mention extra memory (merge sort's O(n) buffer, quicksort's O(log n) stack) and stability if the code depends on it.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
