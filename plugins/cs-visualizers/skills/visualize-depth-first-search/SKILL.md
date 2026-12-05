---
name: visualize-depth-first-search
description: Use when the user asks to visualize, animate or explain step by step how depth-first search (DFS) works in code you wrote or changed, for example "show me how the DFS you wrote walks my graph", "animate this recursive traversal" or "why does it go all the way down before trying the other branch". Produces a self-contained HTML page in the CS learning site's style that plays the search on a small graph, diving down one path and backing up, tied to the user's real code. Typical for maze and puzzle solving, cycle detection, topological ordering, connected components, flood fill, and walking a file tree.
---

# Visualize: Depth-first search (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to depth-first search. The site's lesson ("Algorithms / Depth-first search") is the reference for the idea itself, and `../../kit/examples/dfs.html` is a finished page.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Depth-first search`, scenario `kind` = `"graph"` (edges without a `weight`, so no numbers are drawn on the roads).

## 1. Confirm it is really depth-first

Look for:

- a **recursive call** on each unseen neighbor, or an explicit **stack** (`pop()` from the end) that does the same,
- a **seen set** marked on entering a place and checked before going deeper,
- a **return or pop** that backs up when a place has nothing new left.

It is probably something else when:

- items are taken from the **front** of a list or queue: breadth-first search,
- the code **undoes** a choice before trying the next (removes it from the path, restores a cell): that is backtracking, which is DFS plus an undo, so show the undo step,
- it picks the cheapest next place: Dijkstra's algorithm (use `visualize-greedy-algorithm`).

Note when the code does its work: on entering a place (pre-order) or after the loop on the way out (post-order, as in topological sort). The caption should say which.

## 2. Pick the sample input

Use a graph of 5 to 8 nodes and at most 14 edges: the real graph if it is small, otherwise the part that matters (say what you left out in the lead sentence). Include a loop, so the "already seen" step appears, and a choice of roads at some fork, so backing up is shown. Arrange nodes so roads do not cross, use the user's real names shortened to 3 characters, and say in the lead sentence that the graph is a sample.

## 3. Record the run

Trace the user's real code on that graph. Every step lists all its marks again. Give each node a `badge` with the order it was first reached (nothing until then), and fill `visited` with the nodes in that order (title it with `strip`).

1. The start: the start node `focus`, badge `1`.
2. **Entering a place**: it is `focus`; places on the current path (the call stack) are `accent`, with their roads `accent`; finished places are `settled`.
3. **One step per road** from it, in the order the code checks: to a new place, mark the road and the place `change` and say the search goes deeper now, then record the whole visit of that place before continuing. To a place already seen, mark the road `dim` and say the seen check skips it. Skip the road it came from.
4. **Backing up**: when a place has no new road left, mark it `settled` and say it is finished and the search returns to the previous place.
5. The finished state: every node `settled`, the roads actually taken `settled`, the others `dim`. Point out one place the search reached late even though it is close to the start, and say this is not the shortest route.

Point each step's `line` at the code that is running: entering and marking seen, the loop and the seen check, the recursive call or push, and the return.

## 4. Cost to mention

`O(V + E)` time, `O(V)` memory for the seen record and the path. The path can be as long as the graph is deep, so say whether the user's recursion could overflow the call stack on a long chain and whether an explicit stack would be safer. DFS does not find the fewest-roads route; say so if the user's code relies on it for that.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
