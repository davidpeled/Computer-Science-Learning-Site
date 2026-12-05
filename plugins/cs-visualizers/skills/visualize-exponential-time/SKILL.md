---
name: visualize-exponential-time
description: Use when the user asks to visualize, explain or prove the exponential-time (O(2ⁿ)) cost of code you wrote or changed, for example "why does the solver hang with 40 items?", "show me how many combinations this brute force tries", or "visualize why the recursive fib is so slow". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for trying every subset (include or skip each item), naive recursion that branches twice without memoization, brute-force search over true/false assignments, and some backtracking.
---

# Visualize: Exponential time O(2ⁿ) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to exponential time. The site's lesson ("Complexity / Exponential time O(2ⁿ)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Exponential time O(2ⁿ)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for a choice made independently for each of n items, every combination tried:

- recursion that calls itself twice per item, once with and once without it (`take(i + 1) || skip(i + 1)`),
- a loop over all bitmasks `for (mask = 0; mask < 1 << n; mask++)`,
- recursion like `f(n) = f(n − 1) + f(n − 2)` without a cache: the number of calls grows like 1.6ⁿ, still exponential (say so; the 2ⁿ curve is the upper bound).

It is **not** exponential when results are cached by a small key (memoization or dynamic programming: count the distinct states instead), or when pruning provably cuts all but a polynomial number of branches.

## 2. Choose the unit and the sizes

Count complete combinations checked (leaves of the recursion), or calls if that is what the code does. The grid shows **one cell per combination**, labeled with the items it contains (letters, at most 4) for the first run of 3 items (8 cells, 4 columns). Pick an input where nothing succeeds early (the worst case) and say so. Then 4, 5 and 6 items (16, 32, 64 cells, 8 columns, unlabeled).

## 3. Scenario outline

1. The items and the question, with `line` on the two recursive calls (use / skip).
2. One step per combination for the first run, in the order the code tries them, `line` on the check.
3. The run's dot: 2 × 2 × 2.
4. One step per extra item: the count doubles each time.
5. `2ⁿ` in `accent`, with `n²` and `n` in `dim`: the polynomial curves fall behind almost at once.

## 4. Cost to mention

Translate to time at real sizes: at a billion checks per second, 2³⁰ is a second, 2⁴⁰ about 18 minutes, 2⁵⁰ about 13 days, 2⁶⁰ about 36 years. A faster machine adds only a few items. Name the way out that fits: memoization or dynamic programming (if the state is small, such as index and remaining total), pruning, or a heuristic that gives a good answer instead of the best.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
