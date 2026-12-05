---
name: visualize-class-pspace
description: Use when the user asks to visualize, explain or prove why code you wrote takes exponential time but only polynomial memory, typically a depth-first search over a game tree or over 'for all / exists' choices, for example "show me how the minimax you wrote keeps memory small", "why does the solver run for ages without running out of memory?", or "is this puzzle PSPACE-hard?". Produces a self-contained HTML page in the CS learning site's style that runs the user's depth-first evaluation step by step with only the current path in memory, and places the problem in PSPACE on the class map, tied to the user's real code. Typical for minimax and alpha-beta, quantified formula (QBF) solvers, puzzle and planning solvers, and model checkers.
---

# Visualize: PSPACE: polynomial space (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to PSPACE. The site's lesson ("Complexity / PSPACE: polynomial space") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `PSPACE: polynomial space`, scenario `kind` = `"graph"` for the search tree (place nodes as a tree, with a `"In memory"` strip for the current path), or `"classes"`.

## 1. Confirm the shape

PSPACE is polynomial memory with no limit on time. The typical code is a recursion that explores a tree of choices depth-first and keeps only the current path:

- minimax or alpha-beta over a game with polynomially many moves,
- `exists ? a() || b() : a() && b()` over variables (QBF),
- backtracking planners that do not store visited states.

If the code stores every state it has seen in a table, memory can be exponential: that is the EXPTIME pattern, see visualize-class-exptime.

## 2. Scenario outline (graph kind, a tree of 7 to 8 nodes)

1. The question and the tree (labels of up to 3 characters: `∃x`, `∀y`, leaf values), `line` on the recursion.
2. One step per call finished, in the order the code finishes them: `focus` for the path in memory, `settled` true, `change` false, `dim` for finished subtrees, `badges` for each result, the `visited` strip showing the current path (title it `"In memory"`).
3. Short-circuits: a false under ∀ or a true under ∃ skips the sibling; say so.
4. The answer, the number of leaves (2ⁿ in general) and the largest the memory ever got (the depth).

## 3. Points to make

- Memory is the recursion stack: depth times the frame size, polynomial.
- NP and co-NP are inside PSPACE; PSPACE ⊆ EXPTIME. P = PSPACE is open.
- Guessing does not help with memory (Savitch): NPSPACE = PSPACE.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
