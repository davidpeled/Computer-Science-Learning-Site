---
name: visualize-class-expspace
description: Use when the user asks to visualize, explain or prove why code you wrote needs exponentially much memory, typically because a short description expands into something enormous, for example "why does expanding these templates run out of memory?", "show me how the macro expansion you wrote grows", or "is comparing these compressed patterns EXPSPACE-hard?". Produces a self-contained HTML page in the CS learning site's style that expands the user's description step by step, plots memory against the description's size, and places the problem in EXPSPACE on the class map, tied to the user's real code. Typical for macro and template expansion, regular expressions with repetition counts, compressed or succinct inputs, and some verification problems.
---

# Visualize: EXPSPACE: exponential space (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to EXPSPACE. The site's lesson ("Complexity / EXPSPACE: exponential space") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `EXPSPACE: exponential space`, scenario `kind` = `"growth"` with characters or cells held on the chart, or `"classes"`.

## 1. Confirm the shape

Look for a description that can double what it describes with one more symbol: squaring (`e²`), nested repetition counts (`a{2}{2}{2}`), macros that call themselves twice, templates that include a part twice. Expanding it, the way the code does, takes memory 2^(n^k) for a description of length n.

The **problem** is EXPSPACE-hard only if a known result says so (equivalence of regular expressions with squaring is EXPSPACE-complete). Otherwise say the code uses exponential memory, and whether a smarter algorithm is known to avoid it.

## 2. Scenario outline (growth kind)

1. The base description and one grid cell, `line` on the base case.
2. One step per doubling: the grid shows the expansion (`accent` the old half, `change` the new copy), one dot per size, `line` on the code that copies.
3. When the grid would exceed 64 cells, an empty grid with the count in its title.
4. The curves: `2^n` in `accent`, `n²` and `n` in `dim`.

## 3. Points to make

- PSPACE ≠ EXPSPACE is proven: EXPSPACE-complete problems need exponential memory, not just time.
- EXPTIME ⊆ EXPSPACE; whether they are equal is open.
- Ways out: work on the compressed form directly, cap the expansion depth, or stream the expansion instead of storing it.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
