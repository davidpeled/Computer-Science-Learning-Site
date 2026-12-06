---
name: visualize-class-exptime
description: Use when the user asks to visualize, explain or prove why a problem their code solves needs exponential time, especially games, planning or exhaustive state search, for example "why does the game solver you wrote blow up on bigger boards?", "show me how the endgame table is built", or "is there a polynomial way to solve this game?". Produces a self-contained HTML page in the CS learning site's style that runs the user's backward (retrograde) or exhaustive state search step by step and places the problem in EXPTIME on the class map, tied to the user's real code. Typical for game solvers, endgame tables, model checking of state spaces, and planners that enumerate all states.
---

# Visualize: EXPTIME: exponential time (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to EXPTIME. The site's lesson ("Complexity / EXPTIME: exponential time") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `EXPTIME: exponential time`, scenario `kind` = `"graph"` for the state graph being solved, `"classes"` for where the problem sits.

## 1. Confirm the shape

EXPTIME is 2^(n^k) time. Look for code that enumerates every **state** of something whose number of states is exponential in the input's size:

- a table indexed by board positions, configurations or subsets (`Map<Position, Result>` filled for all positions),
- retrograde analysis (label terminal states, sweep backward until nothing changes),
- breadth-first search over all configurations of an n-part system.

If the number of moves in a game is polynomially bounded, a depth-first search uses only polynomial memory: then the problem is in PSPACE, and visualize-class-pspace fits better.

## 2. Scenario outline (graph kind)

1. A small state graph (8 states at most), moves running one way (top to bottom), `line` on the outer loop.
2. One step per state labeled, in the order the code labels it, `badges` for the label (`win`, `lose`), `settled` and `change` for the two outcomes, `focus` on the moves that decided it, `visited` strip titled `"Labeled"`.
3. The answer for the start state, and the count: every state was visited, and on real inputs there are 2^(n^k) of them.

## 3. Points to make

- P ≠ EXPTIME is proven; EXPTIME-complete problems (generalized chess, checkers, Go) provably have no polynomial algorithm.
- Translate to time: at a billion steps per second, 2⁴⁰ is about 20 minutes and 2⁶⁰ about 36 years.
- Ways out: pruning (alpha-beta), memoization of repeated states, heuristic evaluation with a depth limit, or a smaller model.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
