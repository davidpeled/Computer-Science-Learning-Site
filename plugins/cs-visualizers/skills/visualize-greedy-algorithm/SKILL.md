---
name: visualize-greedy-algorithm
description: Use when the user asks to visualize, animate or explain step by step how a greedy algorithm, or Dijkstra's shortest-path algorithm, works in code you wrote or changed, for example "show me how the route finder you wrote works", "animate Dijkstra on my graph" or "why does this always pick the closest node first". Produces a self-contained HTML page in the CS learning site's style that plays the algorithm on a small weighted graph, finishing the closest node each round, tied to the user's real code. Typical for routing, cheapest-path and "take the best option now" code such as navigation, network routing, or a priority queue of candidates.
---

# Visualize: Greedy algorithm, with Dijkstra's algorithm (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to greedy algorithms. The site's lesson ("Algorithms / Greedy algorithm") is the reference for the idea itself, and `../../kit/examples/dijkstra.html` is a finished page.

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Greedy algorithm`, scenario `kind` = `"graph"`.

## 1. Confirm it is really greedy (and which one)

A greedy algorithm repeatedly **commits to the best-looking choice and never undoes it**. Look for:

- a **selection rule** applied each round (smallest cost, earliest finish, largest value per weight), often a `min`, a sort, or a priority queue (`pop` of the best candidate),
- a **committed set** (`done`, `visited`, `chosen`, `settled`) that only grows,
- **no backtracking**: nothing removes an item from the committed set.

For Dijkstra specifically: a map of best known costs starting at `Infinity` (0 for the start), a loop that picks the unfinished node with the smallest cost, and an update `if (cost[current] + weight < cost[next])` (the "relaxation").

It is probably something else when:

- the code tries a choice and **undoes it** when it fails: that is backtracking,
- it stores the answers to smaller sub-problems in a table and combines them: that is dynamic programming (the knapsack and "fewest coins for any coin set" cases greedy gets wrong; use `visualize-dynamic-programming`),
- the loop visits nodes in discovery order, ignoring cost (a queue or a stack): that is breadth-first or depth-first search.

If the problem is greedy but not shortest paths (interval scheduling, coin change with a canonical coin set, Huffman, Prim, Kruskal), the `graph` kind still fits only when the data is a network. Otherwise use the kind that fits the data (`array` or `tree`) and keep the same story: the rule, the commit, the payoff. If the code allows negative costs, say so: Dijkstra's guarantee does not hold.

## 2. Pick the sample input

Use a graph of 5 to 8 nodes and at most 14 edges: the real graph if it is small, otherwise the part that matters (say what you left out in the lead sentence). Choose it so the **first route found to some node is not the cheapest**, so the improvement step shows why the algorithm keeps checking. Arrange nodes so roads do not cross, using the user's real names shortened to 3 characters, and say in the lead sentence that the graph is a sample.

## 3. Record the run

Trace the user's real code on that graph. Every step lists all its marks again. Give each node a `badge` with its best known cost (`"∞"` when unknown), and fill `visited` with the nodes in the order they were finished (title it with `strip`).

1. The starting state: every cost `∞` except the start at 0, the start marked `focus`.
2. **The greedy choice:** the unfinished node with the smallest cost, marked `settled`. The caption says why it is final (every other route to it passes through something already farther).
3. **One step per road checked** from that node to an unfinished neighbor: the road in `edgeMarks` and the neighbor in `marks`. If the cost improved, mark both `change` and update the badge; if not, mark both `focus` and keep the badge. Reached but unfinished nodes are `accent`. Skip roads to finished nodes.
4. Repeat 2 and 3 until every node is finished.
5. The finished state: every node `settled`, the roads of the best routes `settled`, every other road `dim`. Name one route where the fewest-roads path is not the cheapest.

Point each step's `line` at the code that is running: the initialization, the selection, the `done.add` or commit, the loop over roads, and the comparison.

## 4. Cost to mention

With a plain scan for the closest node, the work is `O(V²)`; with a priority queue it is `O((V + E) log V)`. Say which one the user's code has, and what in it decides that (a loop over every node, or a heap). Mention the requirement that costs are not negative, and whether the code guards against it.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
