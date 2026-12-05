---
name: visualize-a-star
description: Use when the user asks to visualize, animate or explain step by step how A* (A star) search works in code you wrote or changed, for example "show me how the A* pathfinding you wrote runs on my map", "animate the open list" or "why does it skip those nodes compared to Dijkstra". Produces a self-contained HTML page in the CS learning site's style that plays the search on a small weighted graph, always expanding the place with the lowest cost-so-far plus guess, tied to the user's real code. Typical for game pathfinding on grids and tile maps, route planning with a straight-line-distance guess, and puzzle or planning solvers with a heuristic.
---

# Visualize: A* search (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to A* search. The site's lesson ("Algorithms / A* search") is the reference for the idea itself, and `../../kit/examples/dijkstra.html` is a finished weighted-graph page to copy the structure from.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `A* search`, scenario `kind` = `"graph"` (edges with a `weight`, so the costs are drawn on the roads).

## 1. Confirm it is really A*

Look for:

- a **cost so far** per place (`g`, `cost`, `dist`) and a **heuristic** function or table (`h`, `estimate`, `heuristic`, often a Manhattan or straight-line distance to the goal),
- an **open list** (a priority queue, a heap, or a list scanned for the minimum) ordered by `f = g + h`, not by `g` alone,
- an early **exit when the goal is taken from the open list**, and a relaxation step (`if (through < g[next])`) that updates `g` and re-queues the neighbor.

It is probably something else when:

- the open list is ordered by `g` only, or the heuristic is always 0: that is Dijkstra's algorithm (say so: it is A* with no guess, and use `visualize-greedy-algorithm`),
- the open list is ordered by `h` only: that is greedy best-first search, which is fast but does **not** promise the cheapest route,
- every road costs the same and there is no guess: breadth-first search.

Note whether the code has a **closed set** and whether it can reopen a place. Note whether the heuristic is **admissible** (never above the true remaining cost) and consistent. If it can overestimate, say the route may not be the cheapest; show what the code really does.

## 2. Pick the sample input

Use a graph of 5 to 8 nodes and at most 14 edges: the real graph (or grid, drawn as nodes) if it is small, otherwise the part that matters (say what you left out in the lead sentence). Choose it so some places are **never expanded** because their guess is high, so the saving over Dijkstra is visible. Arrange nodes so roads do not cross, with the goal on the opposite side from the start, and use the user's real names shortened to 3 characters. List the guess for every node in the lead sentence, and say the graph is a sample.

## 3. Record the run

Trace the user's real code on that graph. Every step lists all its marks again. Give each node found so far a `badge` with its `f` (nothing until it is found), and fill `visited` with the nodes in the order they were expanded (title it with `strip`).

1. The start: the start node marked `change`, badge its `f = 0 + h`, the open list shown in the caption. Explain `g`, `h` and `f` once, here.
2. **Take the lowest `f` from the open list**: that node `focus`; places still waiting `accent`; expanded places `settled`. List the open list with each `f` in the caption.
3. **One step per road out** of it: a new place gets the road and the place marked `change`, a badge with its `f`, and the caption shows `g + h = f`. A cheaper way to a place already open is `change` too, with the old and new `g`. A road that is no better is `focus` on the road and the place, with the badge unchanged. Skip the road it came from.
4. Repeat 2 and 3 until the goal is **taken**, not merely found (the first time the goal is found it may not be the cheapest).
5. The finished state: the route's nodes and roads `settled`, everything else `dim`, the strip ending on the goal. Say how many places were expanded, name the ones never expanded or never found, and compare with what Dijkstra would have expanded.

Point each step's `line` at the code that is running: the setup, the choice of the lowest `f`, the goal check, the removal from the open list, the loop over roads, the comparison and the update.

## 4. Cost to mention

Worst case `O(E log V)` with a heap (a perfect guess is `O(d)`, a guess of 0 is Dijkstra), and `O(V)` memory for the open list and the cost map, which is usually what limits it on big maps. Say whether the user's code finds the lowest `f` with a heap (cheap) or a scan of the list (`O(V)` per round), and whether the heuristic is admissible. A heuristic that overestimates trades correctness of the cheapest route for speed.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
