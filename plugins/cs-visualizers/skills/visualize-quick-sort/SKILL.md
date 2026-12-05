---
name: visualize-quick-sort
description: Use when the user asks to visualize, animate or explain step by step how quicksort works in code you wrote or changed, for example "show me how the quicksort you wrote partitions my data", "animate the pivot and the two pointers", or "why is this sort slow on sorted input". Produces a self-contained HTML page in the CS learning site's style that plays the partitions on a sample input, with the pivot, the i and j pointers and each item settling in its final place, tied to the user's real code. Typical for a recursive sort with a pivot and a partition function (Lomuto or Hoare), quickselect, and hand-written sorts in performance-sensitive code.
---

# Visualize: Quicksort (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to quicksort. The site's lesson ("Algorithms / Quicksort") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Quicksort`, scenario `kind` = `"array"` (bars, the default view).

## 1. Confirm it is really quicksort

Look for all of these:

- A **pivot** chosen from the part being sorted: the last item, the first, the middle, a random one, or the middle of three.
- A **partition** step that moves items smaller than the pivot to one side and the rest to the other, usually with two indexes (`i` and `j`, or `left` and `right`) and swaps **in the same array**.
- **Two recursive calls** (or a loop plus one call) on the parts left and right of the pivot, and a base case for parts of zero or one item.

Name the partition scheme in the lead sentence:

- **Lomuto**: one index `j` scans, `i` marks the end of the smaller side, and the pivot is swapped into slot `i` at the end. The pivot's final place is known after each partition.
- **Hoare**: two indexes walk toward each other from both ends and swap pairs that are on the wrong side. Fewer swaps, but the pivot is not necessarily in its final place afterwards; say so and do not mark it `settled` early.

It is probably something else when:

- the code splits at the middle index without comparing to a pivot, then merges: that is **merge sort**,
- it recurses into only **one** side and stops at index `k`: that is **quickselect** (finding the k-th smallest). Use this skill, show only the side it keeps, and say it never sorts the rest,
- it builds new arrays (`filter(x => x < pivot)`) instead of swapping: still quicksort, but not in place. Draw it the same way and say it uses O(n) extra memory.

## 2. Pick the sample input

Use 6 to 8 distinct values, shuffled, with a last item (or whatever this code picks as pivot) that lands near the middle, so the first partition splits the list into two real sides. Say in the lead sentence that the input is a sample. If the user asked why the code is slow, use a short **already sorted** input instead and let the page show every partition peeling off one item.

## 3. Record the run

Trace the user's real code. Keep item `id`s the same in every step and move items by changing their position in `items`. Set `range` to the part being partitioned, so the rest is dimmed.

1. The starting list, nothing marked. Explain pivot and partition in one sentence.
2. **Start a partition**: the pivot marked `accent`, pointers `i` and `j` (or the user's names) at the start of the range, the part listed in the caption.
3. **One step per comparison**: the item being compared `focus`, the pivot `accent`. Say whether it is smaller and what happens.
4. **A swap**: both moved items `change` after they move, and the caption says what the left side now holds. When the code swaps an item with itself, say it stays.
5. **Place the pivot**: it moves to its final slot and is marked `settled`, and the caption names the two sides.
6. A part of one item: mark it `settled` in one step (the base case). Skip empty parts.
7. The finished list, all `settled`: it was sorted in place, without merging.

Items already `settled` keep that mark in every later step and never move. Keep it to about 30 steps: if the input is longer, show the first partition in full and summarize later small partitions in one step each.

Point each step's `line` at the code that is running: the base case, the call to partition, the pivot choice, the loop and comparison, the swap, the final pivot swap and the recursive calls.

## 4. Cost to mention

Average O(n log n): each level of partitions touches every item once, and a pivot near the middle halves the part. Worst case O(n²) when the pivot is always the smallest or largest, which for a first- or last-item pivot is an **already sorted** input; say whether this code is exposed to that and how it picks the pivot. Extra memory is the recursion, O(log n) on average and O(n) in the worst case unless the code recurses into the smaller side first. Quicksort is not stable: say so if the code sorts records by one field.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
