---
name: visualize-class-p
description: Use when the user asks to visualize, explain or prove that a problem their code solves is in P, or why their algorithm is efficient in the theoretical sense, for example "is this problem actually tractable?", "show me why the 2-coloring check you wrote is polynomial", or "is my knapsack DP polynomial?". Produces a self-contained HTML page in the CS learning site's style that runs the user's polynomial algorithm step by step and places the problem in P on the class map, tied to the user's real code. Typical for graph searches (BFS, DFS, shortest paths), matching and flows, sorting-based checks, and dynamic programming over polynomially many states.
---

# Visualize: P: solvable in polynomial time (complexity)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to P. The site's lesson ("Complexity / P: solvable in polynomial time") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `225`, `{{FIELD_NAME}}` = `Complexity`, `{{CONCEPT_NAME}}` = `P: solvable in polynomial time`, scenario `kind` = `"graph"` when the algorithm walks a graph (BFS, DFS, coloring, shortest paths), otherwise `"classes"`.

## 1. Confirm it is in P

The code must answer the yes/no question in time polynomial in the **length of the input**:

- loops nested a fixed number of times over the items, a BFS or DFS over a graph, Dijkstra, a matching or flow algorithm,
- dynamic programming over a table whose size is polynomial in the number of items.

It is **not** a proof of P when the bound depends on the value of a number in the input (`for w <= capacity`, trial division up to √N): that is pseudo-polynomial, exponential in the number of digits. Say so, and say what is known about the problem (knapsack is NP-complete; primality is in P by a different algorithm).

## 2. Scenario outline (graph kind)

1. The graph and the question, `line` on the first assignment of the search.
2. One step per node taken from the queue or stack: its neighbors get their value (`accent` waiting, `focus` current, `settled` done), `line` on the loop body. Use `badges` for the computed value (a color, a distance).
3. The answer, and the count: each node and edge was handled a constant number of times, O(V + E).

For a problem that is not graph-shaped, use the `classes` kind: P with the user's problem as a chip (`change`, then `settled`), `line` on the polynomial loop, and NP around it to show P ⊆ NP.

## 3. Points to make

- P is about the best algorithm for the problem; the user's code is one witness that the problem is easy.
- Polynomial is robust across languages and machines, but n¹⁰ is still slow in practice: give the real exponent of the user's code.
- A small change can leave P: two colors is easy, three is NP-complete; shortest path is easy, longest simple path is NP-hard.

## Finish

Validate the page and tell the user where it is, as the guide describes. If the problem turned out to sit in a different class than the user thought, say so in your reply too, with the reduction or the algorithm that settles it.
