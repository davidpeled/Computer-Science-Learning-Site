---
name: visualize-binary-search
description: Use when the user asks to visualize, animate or explain step by step how binary search works in code you wrote or changed, for example "show me how the binary search you added narrows down", "walk through this lookup in the sorted list", or "make a visual of how the bisect finds the answer". Produces a self-contained HTML page in the CS learning site's style that plays the search step by step on a sample input, tied to the user's real code. Typical for a lookup in a sorted array, a lower/upper bound search, a "first version that fails" bisect, or a search over an answer range with a yes/no check.
---

# Visualize: Binary search (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to binary search. The site's lesson ("Algorithms / Binary search") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Binary search`, scenario `kind` = `"array"`.

## 1. Confirm it is really binary search

Look for all of these:

- **Ordered data** (a sorted array, commits in time order, a numeric range) or a check that flips only once along that order.
- Two bounds (`lo`/`hi`, `left`/`right`, `start`/`end`) and a **middle** computed from them.
- A loop that, each round, **compares at the middle and discards one half** by moving a bound past the middle.

Find which variant it is, and say so in the lead sentence:

- **Exact match**: returns the index of the target or "not found" (`lo <= hi`, `mid + 1` / `mid - 1`).
- **Boundary search** (first/last item that is true, lower/upper bound, first bad version): `lo < hi`, and one bound is set to `mid` instead of `mid ± 1`.
- **Search on the answer** (smallest value that works, capacity, speed): no array at all; the "items" are the candidate values and the check is a function. Show the candidate values as the bars.

It is probably something else when:

- the loop walks one item at a time: that is **linear search**, even if the data is sorted,
- the bounds move but the data is not ordered, or the middle is picked at random: not binary search; say what it is and what makes it correct or not,
- the list is first sorted and then searched: only the search is binary search; mention the sort as its cost.

Note how the middle is computed (`Math.floor((lo + hi) / 2)` or `lo + (hi - lo) / 2`) and whether the loop condition is `<` or `<=`.

## 2. Pick the sample input

Use 8 to 16 sorted values (or commits, or candidate answers) so the search takes 3 to 4 rounds. Choose a target that is **not** the first middle, so at least two halves get discarded. If the code handles "not found" or a boundary, prefer a run that shows it (or add a second short run). Say in the lead sentence that the input is a sample.

## 3. Record the run

Trace the user's real code on the input. Keep item `id`s the same in every step; nothing moves, only `range`, `pointers` and `marks` change. When two pointers land on the same index, join their labels (`lo·mid`) so the text does not overlap.

1. The starting state: all items in `range`, pointers `lo` and `hi`, and what is being looked for.
2. The probe: the middle item marked `focus`, pointers `lo`, `mid`, `hi`, and the comparison in the caption ("31 is smaller than 47, so the target is to the right").
3. The discard: narrow `range` to the half that is left and move the pointers. Say how many candidates remain. For boundary searches, mark the probed item `settled` (it passed) or `change` (it failed) for that step.
4. Repeat 2 and 3 in the order the user's code runs.
5. The end: the found item marked `settled`, or an empty `range` (`[lo, hi]` with `lo > hi`) for "not found". For a boundary search, mark the answer `settled` and the pointer `first bad` or similar.
6. Count the probes in the last caption and compare with checking one by one.

Point each step's `line` at the line of the pasted excerpt that is running (the `mid` line for the probe, the `lo = ...` or `hi = ...` line for the discard).

## 4. Cost to mention

Time is O(log n): every round halves the candidates, so 1,000 items need about 10 probes and a million need about 20. Best case is O(1) (the first middle is the target). Extra memory is O(1) for a loop, O(log n) of stack for a recursive version. It only works on ordered data, so mention what keeps it ordered in this code, and what sorting would cost if it is not already. Point out any real risk in this code: `lo`/`hi` off-by-one, a loop that cannot end (`lo = mid`), or `(lo + hi) / 2` overflow in fixed-width integers.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
