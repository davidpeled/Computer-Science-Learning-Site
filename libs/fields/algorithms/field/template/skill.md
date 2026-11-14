---
name: visualize-__SLUG__
description: Use when the user asks to visualize, animate or explain step by step how __TITLE__ works in code you wrote or changed, for example "show me how the __TITLE_LOWER__ you wrote runs on real data". Produces a self-contained HTML page in the CS learning site's style that plays the algorithm step by step on a sample input, tied to the user's real code. TODO: add the situations where this algorithm usually shows up.
---

# Visualize: __TITLE__ (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to __TITLE__. The site's lesson ("Algorithms / __TITLE__") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `__HUE__`, `{{FIELD_NAME}}` = `__FIELD_TITLE__`, `{{CONCEPT_NAME}}` = `__TITLE__`, scenario `kind` = `"array"`.

## 1. Confirm it is really this algorithm

TODO: the telltale signs of __TITLE__ in code (loop shape, comparisons, invariants). If the user's version differs (a variation, an early exit, a different comparison), show what the code really does and name the difference in the lead sentence.

## 2. Pick the sample input

Use 6 to 10 values small enough to follow by eye. Choose an input that shows the interesting case (not an already-sorted list unless that is the point). Say in the lead sentence that the input is a sample.

## 3. Record the run

Trace the user's real code on that input, one step per moment worth seeing. Keep item `id`s the same in every step and change positions to move things.

1. TODO: the starting state.
2. TODO: the comparison or decision, with the items it looks at marked `focus` and the pointers (`i`, `lo`, `mid`, `hi`...) shown.
3. TODO: the change (a swap, a narrowing `range`), marked `change`.
4. TODO: the finished state, with settled items marked `settled`.

Point each step's `line` at the line of the pasted excerpt that is running.

## 4. Cost to mention

TODO: time and extra memory in the best, average and worst case, and what in this code (not in general) triggers the worst case.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
