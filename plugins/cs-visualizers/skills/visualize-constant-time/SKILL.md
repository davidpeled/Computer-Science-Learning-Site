---
name: visualize-constant-time
description: Use when the user asks to visualize, explain or prove the constant-time (O(1)) cost of code you wrote or changed, for example "show me that this lookup stays O(1)", "why is the cache read constant time?", or "visualize why getting the last item does not depend on the list size". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, counts its steps in a grid and plots each run against the complexity classes, tied to the user's real code. Typical for an array index, a hash map or set lookup, a stack push or pop, the head of a queue, or a fixed number of arithmetic steps.
---

# Visualize: Constant time O(1) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to constant time. The site's lesson ("Complexity / Constant time O(1)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Constant time O(1)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

Look for code that reaches its answer without walking the input: an index computed from the input (`items[i]`, `items[items.length - 1]`), a hash lookup (`map.get(key)`, `set.has(x)`), a push or pop at the end of an array, a fixed number of arithmetic steps. A loop is fine if its number of rounds has a ceiling that does not depend on n (always 3 retries, always 26 letters).

It is **not** O(1) when:

- a loop runs up to `n`, `length` or `size`, even if it usually stops early: that is O(n) in the worst case,
- a library call hides a walk: `includes`, `indexOf`, `find`, `shift`/`unshift` on an array, `slice`, string concatenation in a loop, `Object.keys(obj).length`,
- a hash lookup is on keys that collide on purpose or by a bad hash: then it degrades towards O(n) (say so),
- it is "amortized O(1)", such as appending to a dynamic array: most calls are O(1) but some copy everything. Show the common case and mention the occasional copy.

## 2. Choose the unit and the sizes

Count the operations the code performs (checks, reads, writes, hash computations). The grid shows **the input**, one cell per item, with only the cells the code touches marked, so the untouched majority is visible. Use three sizes that grow fast, such as 4, 16 and 64 (cols 16).

## 3. Scenario outline

1. The smallest input, nothing touched yet; then each operation of the code as one step, marking the touched cell `focus`, with `line` on the operation.
2. The run's dot (`focus`) at its constant cost.
3. Each bigger input in one step: the grid grows, still one or two marked cells, and a dot at the same height.
4. The flat curve, labeled with the constant (for example `"terms": [{ "fn": "1", "coef": 2 }]`), in `accent`: O(1).
5. The `n` curve in `dim` for contrast: what a walk through the input would cost.

## 4. Cost to mention

Name the ceiling (how many operations at most) and what it depends on: the key's length for a string hash, the number of retries. Say if the constant is large in practice (a network call inside is O(1) in n but slow). Mention the amortized or average-case caveat when it applies.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
