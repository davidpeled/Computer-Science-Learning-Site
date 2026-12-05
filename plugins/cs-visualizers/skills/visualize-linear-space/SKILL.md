---
name: visualize-linear-space
description: Use when the user asks to visualize, explain or prove the memory use (O(n) extra space) of code you wrote or changed, for example "how much memory does the dedupe you wrote use?", "show me why this copies the whole list", or "visualize the cache growing with the input". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, shows its extra memory cell by cell and plots the peak of each run against the complexity classes, tied to the user's real code. Typical for copies (slice, spread, map, filter), a set or map of seen items, memo tables with one entry per item, result arrays, and recursion that goes one item deep per call.
---

# Visualize: Linear memory O(n) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to linear space. The site's lesson ("Complexity / Linear memory O(n)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Linear memory O(n)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Find the structure that grows with the input: a copy of it, a `Set`/`Map` of seen items, a cache or memo table with one entry per item, a result array, a queue or stack that can hold every item, or a recursion depth of n (one frame per item).

It is **not** O(n) when the structure is bounded by something smaller (a set of at most 26 letters is O(1); a set of distinct values is O(k), name k), or when it holds a pair per item pair (O(n²): use the quadratic-space skill).

## 2. Choose the unit and the sizes

One grid cell per **entry** in the growing structure, labeled with the real item when it fits (ids, values, at most 4 characters). The newest entry is `change`, others `accent`. Pick the input that makes it grow most (no duplicates for a dedupe, no hits for a cache) and say so. First run 6 to 8 items, then 12, 24, 48 (cols 16, unlabeled).

## 3. Scenario outline

1. The empty structure, `line` on where it is created.
2. One step per item, one more entry each, `line` on the add.
3. The run's dot at the final (peak) size.
4. Bigger runs: twice the input, twice the entries.
5. `n` in `accent`, then `1` and `n²` in `dim`.

## 4. Trade-offs to cover

O(n) memory is often what buys O(n) time (a set instead of comparing every pair). Say what this code gains from it, and when it matters: inputs bigger than memory, many concurrent calls, mobile devices. Name the alternative if there is one: in place, streaming, or sorting first.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
