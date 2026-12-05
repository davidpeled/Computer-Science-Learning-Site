---
name: visualize-class-l
description: Use when the user asks to visualize, explain or prove that code you wrote answers a question with only a few counters or pointers of memory, for example "show me why the bracket checker you wrote needs almost no memory", "can this be done in a streaming pass?", or "how much memory does this scan really use?". Produces a self-contained HTML page in the CS learning site's style that scans the input step by step, shows the few numbers held in memory, plots memory in bits against input size, and places the problem in L on the class map, tied to the user's real code. Typical for streaming checks, counters instead of stacks, two-pointer scans and validations over read-only input.
---

# Visualize: L: logarithmic space (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to L. The site's lesson ("Complexity / L: logarithmic space") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `L: logarithmic space`, scenario `kind` = `"growth"` with memory in bits on the chart and the input as the grid, or `"classes"`.

## 1. Confirm the memory

L is O(log n) bits of **scratch** memory; the input is read-only and not counted. The code qualifies when it keeps only a constant number of variables that each hold a number up to about n (an index, a counter, a node name):

- a counter instead of a stack (`depth++` / `depth--` for one kind of bracket),
- two pointers into an array, a running comparison with the previous item,
- re-reading the input instead of copying it.

It does **not** qualify if it builds anything that grows with the input: a copy, a set of seen items, a stack, a recursion as deep as n.

## 2. Scenario outline (growth kind)

1. The input as the grid (one cell per character or item, at most 64), `line` on the loop.
2. One step per item read (`focus` the current cell, `settled` the read ones), the grid title naming the variables' values ("i = 3, depth = 2").
3. The run's dot: memory in bits, 2 × ⌈log₂(n + 1)⌉ for two counters up to n.
4. Bigger runs as dots with empty grids: one more bit per doubling.
5. The curves: the exact memory (`settled`), `log n` (`accent`) and `n` (`dim`, what a copy would cost).

## 3. Points to make

- L ⊆ NL ⊆ P: few bits mean few states, so the program also finishes in polynomial time.
- Proven: L ≠ PSPACE. Open: L = P.
- This is the theory of streaming code: say whether the user's code is one pass or needs several.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
