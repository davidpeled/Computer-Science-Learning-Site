---
name: visualize-bubble-sort
description: Use when the user asks to visualize, animate or explain step by step how bubble sort works in code you wrote or changed, for example "show me how the bubble sort you wrote runs on real data", "animate the swap loop you added", or "make a visual of how this sorts". Produces a self-contained HTML page in the CS learning site's style that plays the sort as floating bubbles on a sample input, tied to the user's real code. Typical for code with two nested loops that compare neighbors and swap them, often with a swapped flag for an early exit.
---

# Visualize: Bubble sort (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to bubble sort. The site's lesson ("Algorithms / Bubble sort") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Bubble sort`, scenario `kind` = `"array"` with `"view": "bubbles"`.

## 1. Confirm it is really bubble sort

Look for all of these:

- An **outer loop of passes** and an **inner loop over adjacent pairs** (`i` and `i + 1`).
- A comparison of the two neighbors and a **swap** when they are out of order.
- Usually an inner bound that shrinks every pass (`length - 1 - pass`), because the tail is already settled, and often a `swapped` flag that stops early.

It is probably something else when:

- the inner loop looks for a minimum and swaps once per pass: that is **selection sort**,
- items are shifted along into a sorted prefix: that is **insertion sort**.

If the code lacks the shrinking bound or the early exit, show what it really does (more comparisons) and name the difference in the lead sentence.

## 2. Pick the sample input

Use 6 to 8 values with a big one near the front (so the bubble visibly travels), and not already sorted. Say in the lead sentence that the input is a sample.

## 3. Record the run

Trace the user's real code, one step per moment worth seeing. Keep item `id`s the same in every step and move items by changing their position. Pointer `i` shows the left item of the pair.

1. The starting row of bubbles.
2. A comparison: the two neighbors marked `focus`, pointer `i`, `range` set to the part still being sorted.
3. A swap: the carried (bigger) bubble marked `change` after it moves, so it floats up as it travels.
4. No swap: the pair stays, say why in the caption.
5. End of each pass: the last bubble of the range marked `settled`. For a long input, show the first two passes in full and then summarize the later passes in one step each.
6. The early exit (if the code has one), or the final sorted row all `settled`.

Point each step's `line` at the line of the pasted excerpt that is running.

## 4. Cost to mention

Time is about n² comparisons for a random or reversed input; with an early-exit flag a sorted input costs one pass, O(n). Extra memory is O(1): it sorts in place. It is stable only when the comparison is strict (`>`), so say which one this code uses.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
