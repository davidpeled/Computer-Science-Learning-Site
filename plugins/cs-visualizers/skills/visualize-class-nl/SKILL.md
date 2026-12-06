---
name: visualize-class-nl
description: Use when the user asks to visualize, explain or prove the memory needed to decide reachability or 2-SAT in code you wrote, or what nondeterministic log space means for it, for example "show me why path-finding through these one-way dependencies needs a visited set", "how little memory can reachability use?", or "why is 2-SAT easy but 3-SAT hard?". Produces a self-contained HTML page in the CS learning site's style that plays a guessing walk through a directed graph step by step, keeping only the current node and a counter, and places the problem in NL on the class map, tied to the user's real code. Typical for dependency graphs, state machines, reachability checks and implication graphs.
---

# Visualize: NL: guessing in logarithmic space (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to NL. The site's lesson ("Complexity / NL: guessing in logarithmic space") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `NL: guessing in logarithmic space`, scenario `kind` = `"graph"` for the directed graph (place nodes so every edge runs left to right, and say so), or `"classes"`.

## 1. Recognize the problem

NL is logarithmic memory plus guessing: the answer is yes if **some** series of guesses says yes. Its defining problem is directed reachability ("can s reach t through one-way edges?"). Look for:

- dependency or call graphs where the code asks "does A depend on B, directly or not?",
- state machines asking "can this state be reached?",
- 2-SAT through its implication graph (x → y edges).

The user's code almost certainly uses a visited set or a queue (O(n) memory); that is fine and polynomial. The page shows what a guesser would remember instead, and why that defines the class.

## 2. Scenario outline (graph kind)

The graph renderer has no arrowheads: place nodes so every edge runs left to right and say so in the first caption.

1. The graph and the question, s and t marked `accent`, `line` on the user's search entry point.
2. An unlucky series of guesses, one step per node: `focus` where the walk is, `dim` where it was (forgotten), a `badges` step counter, `change` at the dead end.
3. A lucky series that reaches t (`settled`).
4. The conclusion: one lucky series is enough; memory was one node and one counter.

## 3. Points to make

- L ⊆ NL ⊆ P; NL = co-NL (Immerman–Szelepcsényi); NL ⊆ SPACE(log² n) (Savitch).
- 2-SAT is NL-complete and easy; 3-SAT is NP-complete. The size of a clause changes the class.
- In practice the user's BFS is the right tool: linear time is better than log-squared memory with quasi-polynomial time.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
