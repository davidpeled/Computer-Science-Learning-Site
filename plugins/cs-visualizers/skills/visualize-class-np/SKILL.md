---
name: visualize-class-np
description: Use when the user asks to visualize, explain or prove that a problem their code deals with is in NP, or how a verifier or certificate check works, for example "show me how the validator you wrote checks a solution", "why is checking a Sudoku easy but solving it hard?", or "is this problem in NP?". Produces a self-contained HTML page in the CS learning site's style that runs the user's checker on a proposed answer step by step and places the problem in NP on the class map, tied to the user's real code. Typical for solution validators, constraint checkers, schedule or assignment verifiers, and brute-force search wrapped around a check.
---

# Visualize: NP: checkable in polynomial time (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to NP. The site's lesson ("Complexity / NP: checkable in polynomial time") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `NP: checkable in polynomial time`, scenario `kind` = `"graph"` when the certificate lives on a graph (a coloring, a path, a set of nodes), otherwise `"classes"`.

## 1. Find the checker and the certificate

Look for a function that takes the instance **and a proposed answer** and returns true or false: `isValid(schedule)`, `checkSolution(grid)`, `verifyPath(path)`. The proposed answer is the **certificate**. The problem is in NP when:

- the certificate is polynomially small (a coloring, an order, a subset, a filled grid), and
- the checker runs in polynomial time in the instance's length.

A search that loops over all candidates and calls the checker (`for (const candidate of all()) if (isValid(candidate))`) is the brute-force side of the same problem: exponential, and a sign the problem may be NP-complete.

## 2. Scenario outline (graph kind)

1. The instance with the certificate shown as `badges`, the claim in the caption, `line` on the checker's loop.
2. One step per constraint checked (`focus` the edge or nodes being compared, earlier ones `settled`), `line` on the comparison.
3. The verdict and the count (polynomial), compared with how many candidates a search would face (3ⁿ colorings, n! orders).

For other shapes use the `classes` kind: NP with the user's problem in `np` (or `npc` only if you also show a reduction from a known NP-complete problem), `line` on the checker.

## 3. Points to make

- NP is about checking yes answers. It is not "non-polynomial": everything in P is in NP.
- A no answer may have no short proof; that is co-NP.
- If the problem is NP-complete, point to visualize-np-complete for the reduction.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
