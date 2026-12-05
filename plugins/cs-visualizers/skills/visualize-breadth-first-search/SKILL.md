---
name: visualize-breadth-first-search
description: Use when the user asks to visualize, animate or explain step by step how breadth-first search (BFS) works in code you wrote or changed, for example "show me how the BFS you wrote runs on my graph", "animate the queue in this traversal" or "why does this find the fewest hops". Produces a self-contained HTML page in the CS learning site's style that plays the search on a small unweighted graph, one ring at a time, tied to the user's real code. Typical for shortest path by number of steps, level-order tree traversal, social-network "degrees of separation", grid and puzzle solvers, and crawlers with a depth limit.
---

# Visualize: Breadth-first search (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to breadth-first search. The site's lesson ("Algorithms / Breadth-first search") is the reference for the idea itself, and `../../kit/examples/bfs.html` is a finished page.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Breadth-first search`, scenario `kind` = `"graph"` (edges without a `weight`, so no numbers are drawn on the roads).

## 1. Confirm it is really breadth-first

Look for:

- a **queue** (`queue.shift()`, `deque.popleft()`, a `Queue`) where new items are added at the back and the next one is taken from the front,
- a **seen set or a distance map** checked before adding, so nothing is queued twice,
- a loop that runs **until the queue is empty**.

It is probably something else when:

- the next item comes from the **end** of the list (`pop()`): that is a stack, so depth-first search,
- the next item is the one with the **smallest cost** (a heap or a `min`): that is Dijkstra's algorithm (use `visualize-greedy-algorithm`),
- it **recurses** into a neighbor straight away: depth-first search.

Note where the code marks a place as seen: when it is queued (correct, each place queued once) or when it is taken out (a place can be queued several times). Show what the code really does.

## 2. Pick the sample input

Use a graph of 5 to 8 nodes and at most 14 edges: the real graph if it is small, otherwise the part that matters (say what you left out in the lead sentence). Include at least one place reachable by two routes, so the "already seen" step appears. Arrange nodes so roads do not cross, use the user's real names shortened to 3 characters, and say in the lead sentence that the graph is a sample.

## 3. Record the run

Trace the user's real code on that graph. Every step lists all its marks again. Give each node a `badge` with its number of roads from the start (nothing until it is found), and fill `visited` with the nodes in the order they were explored (title it with `strip`).

1. The start: the start node marked `change`, badge `0`, queue shown in the caption.
2. **Take from the front of the queue**: that node `focus`; nodes still waiting `accent`; explored nodes `settled`.
3. **One step per road** from it: to a new place, mark the road and the place `change`, set its badge, and say what the queue now holds. To a place already seen, mark the road `dim` and the place `focus`, and say the seen check skips it. Skip the road it came from.
4. Repeat 2 and 3 until the queue is empty.
5. The finished state: every node `settled`, the roads that found each place `settled`, the others `dim`. Name the fewest-roads route to the farthest node.

Point each step's `line` at the code that is running: the setup, the dequeue, the loop over neighbors, the seen check, the record and enqueue.

## 4. Cost to mention

`O(V + E)` time, `O(V)` memory for the queue and the seen record. The queue holds a whole ring at once, so it grows with how wide the graph is. Say whether the user's code takes items off the front cheaply (`shift()` on a large array is `O(n)`; a real queue or index pointer is `O(1)`). If roads have different costs, say that the fewest-roads route is not necessarily the cheapest.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
