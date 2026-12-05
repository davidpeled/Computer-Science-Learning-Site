---
name: visualize-merge-sort
description: Use when the user asks to visualize, animate or explain step by step how merge sort works in code you wrote or changed, for example "show me how the merge sort you added splits and merges", "walk through the recursion in this sort", or "make a visual of how the halves are combined". Produces a self-contained HTML page in the CS learning site's style that plays the splits and merges on a sample input, tied to the user's real code. Typical for a recursive sort that cuts a list in half and merges two sorted halves with a front-of-each-half comparison.
---

# Visualize: Merge sort (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to merge sort. The site's lesson ("Algorithms / Merge sort") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Merge sort`, scenario `kind` = `"array"`.

## 1. Confirm it is really merge sort

Look for all of these:

- A **base case** (a list of zero or one item is returned as is).
- A **split** at the middle and **two recursive calls**, one per half.
- A **merge** step that walks two sorted runs with two indexes and always takes the smaller front item, then copies whatever is left of the other run.

It is probably something else when:

- one recursive call handles a partition around a pivot and nothing is merged: that is **quicksort** (use `visualize-quick-sort`),
- the list is merged from runs found in the data, or from fixed-size runs bottom up with no recursion: that is a **natural** or **bottom-up** merge sort. Say so in the lead sentence; the merge steps are the same, the splitting is not.

Note whether the comparison is `<=` (stable) or `<` (not stable), and whether merge allocates new arrays or reuses a buffer.

## 2. Pick the sample input

Use 6 items (8 at most: every extra level adds a round of merges). Choose values where the halves interleave, such as `6, 3, 8, 1, 7, 2`, not an already sorted list. Say in the lead sentence that the input is a sample.

## 3. Record the run

Trace the user's real code on the input. Keep item `id`s the same and move items by changing their position. While two halves merge, show the range in three runs side by side: merged output so far, what is left of the left half, what is left of the right half. Each pick moves the smaller front item to the end of the output.

1. The starting list.
2. A split: set `range` to the part being split and mark the left half `accent`. Say the two halves in the caption.
3. The base case is not worth its own step; go straight to the merge of the first two single items.
4. A merge start: the two sorted halves, with the left half `accent`.
5. A comparison: the two fronts marked `focus`, pointers `i` and `j` on them.
6. A pick: the smaller front moves to the end of the output run, the output marked `change`.
7. The leftover step: when one half is empty, the rest of the other follows in one step.
8. The merged result, then the next split or merge in the order the user's recursion really runs.
9. The final list, all `settled`.

Point each step's `line` at the line of the pasted excerpt that is running.

## 4. Cost to mention

Time is n log n in every case: log n levels of splitting, and each level merges every item once. Extra memory is O(n) for the copies made while merging (say which lines make them in this code). It is stable if the comparison takes the left item on ties.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
