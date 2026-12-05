---
name: visualize-factorial-time
description: Use when the user asks to visualize, explain or prove the factorial-time (O(n!)) cost of code you wrote or changed, for example "how many routes does this planner try?", "show me why trying every order explodes", or "visualize the cost of the permutation search you wrote". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for trying every order or permutation, such as brute-force routing (traveling salesman), scheduling or seating by trying all orders, and generating all permutations.
---

# Visualize: Factorial time O(n!) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to factorial time. The site's lesson ("Complexity / Factorial time O(n!)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Factorial time O(n!)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for code that builds every **ordering** of n items: a recursion that loops over the items not used yet and recurses with one fewer (`for (x of remaining) go([...route, x])`), library permutation generators (`itertools.permutations`), or nested choices where each level has one option fewer than the last.

It is **not** factorial when only subsets are chosen (order does not matter: that is 2ⁿ, use the exponential skill), when only k of the n positions are filled (n!/(n−k)!; say so), or when a cache keyed by (set of visited items, last item) is used (Held–Karp: O(n²·2ⁿ)).

## 2. Choose the unit and the sizes

Count complete orderings measured (leaves). The grid shows **one cell per ordering**, labeled with the items in order (letters, at most 4 characters): 3 items give 6 cells (3 columns), 4 items 24 cells (6 columns). 5 items (120) are too many to draw: empty `cells`, count in the title.

## 3. Scenario outline

1. The items and the choice: n options for the first position, then n − 1, …
2. One step per ordering for the first run, in the code's order, `line` on the check of a complete ordering or on the recursive call.
3. The run's dot: 3! = 6.
4. Bigger runs: each new item multiplies the count by n.
5. `n!` in `accent`, then `2ⁿ` and `n²` in `dim`: even exponential falls behind.

## 4. Cost to mention

At a billion orderings per second: 13 items take about 6 seconds, 15 about 22 minutes, 20 about 77 years. Name the way out that fits: dynamic programming over subsets (O(n²·2ⁿ), usable to about 25 items), branch and bound, or a heuristic such as nearest neighbor (O(n²), good but not guaranteed best).

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
