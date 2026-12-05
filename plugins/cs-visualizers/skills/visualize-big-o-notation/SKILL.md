---
name: visualize-big-o-notation
description: Use when the user asks to visualize, explain or prove the Big O (or little o, Theta, Omega) cost of code you wrote or changed, for example "why is this O(n log n) and not O(n)?", "show me what O(n²) means for the function you wrote", or "is my loop O(n) or o(n)?". Produces a self-contained HTML page in the CS learning site's style that counts the code's steps at a few sizes, fits them, and shows which bound holds from which n₀ on, tied to the user's real code. Use it for the notation itself (constants dropped, a bound and its n₀, tight versus loose, strict o versus O); it also covers the common growth rates from O(1) to O(n!) and the code shapes behind them. For where a problem sits among P, NP and PSPACE, use visualize-complexity-classes or that class's skill instead.
---

# Visualize: Big O and little o (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to Big O and little o. The site's lesson ("Complexity / Big O and little o") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Big O and little o`, scenario `kind` = `"growth"`.

## 1. Find the cost function

Count the steps of the user's code exactly for a few sizes (a step is an assignment, a comparison, an arithmetic operation, a call), or count one dominant unit (comparisons, iterations of the innermost loop) and say so. Write the count as a formula in n, such as `3n + 8` or `n(n−1)/2`. If the count depends on the input (an early return, a hash collision), say which case you count: worst case unless the user asks otherwise.

Then state the claim the page proves. Typical ones:

- **f is O(g)**: give a constant c and an n₀ with f(n) ≤ c·g(n) for every n ≥ n₀. Find them by solving the inequality, then check a few n by hand.
- **f is not O(g)**: show that every c·g is overtaken (f(n)/g(n) grows without limit).
- **f is o(g)**: show that for c = 1, ¼ and ⅛ an n₀ exists and moves right as c shrinks (f(n)/g(n) tends to 0).
- **f is O(g) but not o(g)** (a tight bound, Θ): the ratio f/g settles at a constant.

## 2. Choose the chart

`xMax` a little past the largest n₀ you show; `yMax` so the cost curve stays inside. Curves: the user's cost `f` as its exact formula (`terms`), the bound `g`, and `c·g` with the constant you chose (`"coef"`). For little o, add `c·g` for two or three shrinking c. Plot 4 to 6 measured runs of the code as points on `f`. There is usually no grid: leave `grid` out of every step unless you also show the counting of one run.

## 3. Scenario outline

1. The measured runs only, as dots, with the counts in the caption.
2. The exact cost curve through them (`focus`), naming the formula and where each term comes from in the code (point `line` at it).
3. The bound g alone (`accent`): it is below f, so "at most g" is not true as it stands.
4. c·g with the chosen constant (`accent`), then the `threshold` at n₀ with f marked `settled`: from here on the bound holds.
5. Optional: a looser bound (also true, but we quote the tightest), or a bound that fails (`change`).
6. For little o: one step per shrinking c, each with its own n₀, then the ratio in words.

Point `line` at the code that produces each term (the loop for the n term, the setup for the constant), or leave it out for steps about the math alone.

## 4. Points to make

- Constants and lower-order terms are dropped because they stop mattering as n grows; show where in this code they come from.
- Big O is an upper bound and says nothing about the best case; best, average and worst case are separate questions, each with its own bound.
- Little o is strict: O(n) code can be o(n²) but never o(n).
- If the code is in a different class than the user thought, show the counts that settle it.
- Name the code shape behind the rate, as the lesson's table does: a fixed number of steps O(1), halving O(log n), one loop O(n), split in halves with linear work per level O(n log n), two nested loops O(n²), two recursive calls per item O(2ⁿ), every order O(n!). Memory follows the same scale, counting only what the code allocates.
- Big O describes this program. Whether the problem has a better program is a question of complexity classes (visualize-complexity-classes).

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
