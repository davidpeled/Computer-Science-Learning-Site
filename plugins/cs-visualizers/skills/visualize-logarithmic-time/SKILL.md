---
name: visualize-logarithmic-time
description: Use when the user asks to visualize, explain or prove the logarithmic-time (O(log n)) cost of code you wrote or changed, for example "show me why the bisect only takes a few steps", "prove the tree lookup you wrote is O(log n)", or "visualize how many probes the search makes as the data grows". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for binary search, lower/upper bound, git bisect, lookups in balanced search trees, heap push and pop, and loops that halve or double a variable.
---

# Visualize: Logarithmic time O(log n) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to logarithmic time. The site's lesson ("Complexity / Logarithmic time O(log n)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Logarithmic time O(log n)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for a step that cuts what is left by a constant fraction: a loop over `lo`/`hi` that moves one bound past the middle, a recursion into one half only, a loop whose variable is multiplied or divided (`i *= 2`, `n = n >> 1`), a walk down a balanced tree or a heap, one level per step.

It is **not** O(log n) when:

- both halves are visited (that is a full traversal, O(n), or O(n log n) with linear work per level),
- the tree is not balanced: an unbalanced search tree can degrade to a list, O(n) per lookup (say what keeps it balanced, or that nothing does),
- the data is sorted first inside the same call: then the sort, O(n log n), dominates.

## 2. Choose the unit and the sizes

Count probes (iterations of the halving loop, or levels walked). The grid shows **the input**, one cell per item: the probe is `focus`, ruled-out items `dim`. Use the worst case (a target that is missing, or the one found last) so the run goes all the way. Sizes that double: 16, 32, 64 (cols 16).

## 3. Scenario outline

1. The first input with every cell a candidate.
2. For each probe: the probed cell `focus`, then the cells ruled out turning `dim`, with `line` on the comparison and then on the bound that moves.
3. The run's dot, with the count in the caption (16 → 8 → 4 → 2 → 1: 5 probes).
4. Bigger runs, one step each: doubling n adds one probe.
5. The exact curve (`"log n"` plus a constant, `settled`), then `log n` in `accent` and `n` in `dim`.

## 4. Cost to mention

log₂ of a thousand is 10, of a million 20, of a billion 30. Name the precondition this code relies on (sorted data, a balanced tree, a heap property) and what maintaining it costs. A recursive version also uses O(log n) stack, a loop O(1).

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
