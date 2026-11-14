---
name: visualize-bucket-sort
description: Use when the user asks to visualize, animate or explain step by step how bucket sort, or any sort that spreads values into groups first, works in code you wrote or changed, for example "show me how the bucket sort you wrote distributes the values", "animate how items go into buckets", or "make a visual of the grouping before the sort". Produces a self-contained HTML page in the CS learning site's style that plays values dropping into real buckets, each bucket being sorted, and the buckets being read out in order, tied to the user's real code. Typical for code that maps a number (score, percentage, age, price) to a bucket index and then sorts the small buckets.
---

# Visualize: Bucket sort (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to bucket sort. The site's lesson ("Algorithms / Bucket sort") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Bucket sort`, scenario `kind` = `"buckets"`.

## 1. Confirm it is really bucket sort

Look for all of these:

- A **bucket index computed from the value** (`Math.floor(value / size)`, a lookup, a hash of a range), not by comparing the value to other values.
- An array of **buckets** (arrays, lists or maps) that values are pushed into.
- A **second step on each bucket**: its own sort (often the built-in or insertion sort).
- A final **concatenation of the buckets in index order**.

It is probably something else when:

- buckets only count how often a value occurs, with no per-bucket sort: that is **counting sort**,
- values are grouped by one digit per round: that is **radix sort**,
- the buckets are a hash table with no order between them: that is grouping, not sorting.

Look for the failure case the code does not guard against: a value outside the expected range (an index out of bounds) and clumped data (one bucket holding almost everything). Name it in the page if it applies.

## 2. Pick the sample input

Use 8 to 12 values and 4 to 6 buckets, with at most 4 values landing in any one bucket (the picture shows 4 stacked items per bucket). Make sure at least two buckets receive values in the wrong order, so a bucket sort step is visible, and one bucket stays empty or gets a single value. Label each bucket with the range or key it owns, using the user's real ranges. Say in the lead sentence that the input is a sample.

## 3. Record the run

Trace the user's real code on the input. Every item is in exactly one place in each step: `input`, a bucket, or `output`. Keep item `id`s the same and move an item by taking it out of one list and putting it in another. Items in a bucket are listed bottom of the pile first.

1. The starting state: every value in `input`, all buckets empty, labelled with their ranges.
2. One step per value dropped into its bucket. The caption shows the real index calculation (`37 / 10 = 3`). Mark the moved item `change`.
3. For each bucket that holds more than one value: a step with the bucket's items marked `focus`, then (if the order changes) a step with them reordered and marked `change`. Skip buckets of 0 or 1 items.
4. One step per non-empty bucket, in order, moving its items into `output` marked `settled`.
5. The final sorted row.

Point each step's `line` at the line of the pasted excerpt that is running.

## 4. Cost to mention

Time is about n + k when values spread evenly over k buckets (n to spread, small sorts inside the buckets). The worst case is the cost of the inner sort on one huge bucket, often O(n²) with insertion sort or O(n log n) with a good one. Extra memory is O(n + k). Say whether this code's inner sort is stable, because that decides whether the whole sort is.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
