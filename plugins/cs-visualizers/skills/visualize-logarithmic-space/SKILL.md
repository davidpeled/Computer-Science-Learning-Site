---
name: visualize-logarithmic-space
description: Use when the user asks to visualize, explain or prove the memory use (O(log n) space, usually stack depth) of code you wrote or changed, for example "how deep does this recursion go?", "show me the call stack of the search you wrote", or "visualize why the recursive quicksort does not overflow the stack". Produces a self-contained HTML page in the CS learning site's style that runs the code on growing inputs, shows its extra memory cell by cell and plots the peak of each run against the complexity classes, tied to the user's real code. Typical for recursive binary search, recursion into balanced trees, quicksort's stack on average, and divide and conquer that handles one half at a time.
---

# Visualize: Logarithmic memory O(log n) (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to logarithmic space. The site's lesson ("Complexity / Logarithmic memory O(log n)") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `Logarithmic memory O(log n)`, scenario `kind` = `"growth"`.

## 1. Confirm the class

The memory is usually the **call stack**: each open call keeps a frame (its parameters and locals). Find the deepest chain of open calls. If each call recurses on a constant fraction of its input (one half, or the smaller part first), the depth is O(log n).

It is **not** O(log n) when:

- the recursion goes one item at a time (`walk(node.next)`, `sum(rest)`): depth n, O(n),
- the split can be lopsided (quicksort with a bad pivot recursing into the bigger part first): worst case O(n); say whether this code guards against it,
- the calls also allocate buffers that grow with n (merge sort's merge buffer is O(n), which dominates).

## 2. Choose the unit and the sizes

One grid cell per **stack frame**, oldest first, labeled with the size of the problem that call works on (`16`, `8`, `4`, at most 4 characters), 8 columns. The newest frame is `change`, open frames `accent`. Use the worst case (the deepest path) and say which input causes it. Sizes that double: 16, 32, 64.

## 3. Scenario outline

1. The first call and its frame, `line` on the recursive call.
2. One step per deeper call: a new frame on top, with the size it works on.
3. The deepest point: say how many frames are open at once.
4. The unwinding in one step (frames freed), and the run's dot at the peak.
5. Bigger runs: doubling n adds one frame.
6. The exact curve (`log n` plus a constant, `settled`), then `log n` in `accent` and `n` in `dim`.

## 4. Trade-offs to cover

Call stacks are small (often around 1 MB): O(log n) depth is always safe, O(n) depth can overflow on big inputs. If the same algorithm can be a loop, it needs O(1); recursion here is for clarity, not need. Count the other memory too and report the larger.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes. If the code turned out to be in a different class than the user expected, say so in your reply too, with the counts that show it.
