---
name: visualize-constant-space
description: Use when the user asks to visualize, explain or prove the memory use (O(1) extra space) of code you wrote or changed, for example "show me that this runs in place", "does the reverse you wrote allocate anything?", or "visualize the memory of this loop". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, shows its extra memory cell by cell and plots the peak of each run against the complexity classes, tied to the user's real code. Typical for in-place algorithms (two pointers, swaps, partitioning), running totals and counters, and streaming over input that is never stored.
---

# Visualize: Constant memory O(1) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to constant space. The site's lesson ("Complexity / Constant memory O(1)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Constant memory O(1)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Count every place the code stores something besides its input: local variables, new arrays or objects, strings it builds, and **stack frames** if it recurses. O(1) means that count has a ceiling independent of n: a few counters, pointers and temporaries.

It is **not** O(1) extra space when:

- it copies or spreads the input (`slice`, `[...items]`, `map`, `filter`, `concat`, `split`, `Array.from`): O(n),
- it fills a set, map, cache or result array that grows with the input,
- it recurses with depth depending on n: O(depth), even with no arrays,
- it builds a string in a loop.

Returning a result the caller asked for is usually not counted, but say so if the result is as big as the input.

## 2. Choose the unit and the sizes

One grid cell per **extra variable**, labeled with its name (`i`, `j`, `tmp`, `sum`, at most 4 characters). A variable that does not exist yet is an empty cell `{}`; one being written is `change`; one in use is `accent`. Use a small input for the first run (5 to 8 items) and say what the code does to it in the captions. Then three bigger sizes, each with the same cells.

## 3. Scenario outline

1. No extra memory yet.
2. Each variable as it is created (`change`), with `line` on its declaration.
3. The main loop, a few steps, showing the same cells being reused, never added to.
4. The run's dot at the peak count.
5. Bigger runs, one step each: same cells, same height.
6. The flat curve labeled with the count (`[{ "fn": "1", "coef": 3 }]`) in `accent`, and `n` in `dim`: what a copy would cost.

## 4. Trade-offs to cover

In-place code changes its input; say whether the caller expects that. O(1) memory sometimes costs time (a nested loop instead of a set: O(n²) instead of O(n)); say which this code chose.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
