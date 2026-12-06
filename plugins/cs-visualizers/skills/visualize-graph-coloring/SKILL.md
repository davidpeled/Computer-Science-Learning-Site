---
name: visualize-graph-coloring
description: Use when the user asks to visualize, animate or explain step by step how graph coloring works in code you wrote or changed, for example "show me how the scheduler you wrote picks days without clashes", "animate the register allocator's coloring" or "why did this node get the third color". Produces a self-contained HTML page in the CS learning site's style that plays greedy (Welsh-Powell or first-fit) coloring on a small graph, one node at a time, tied to the user's real code. Typical for timetabling and meeting or job scheduling with conflicts, register allocation, frequency or channel assignment, and any code that gives neighbors different slots, colors or groups.
---

# Visualize: Graph coloring (algorithm)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to graph coloring. The site's lesson ("Algorithms / Graph coloring") is the reference for the idea itself, and `../../kit/examples/bfs.html` is a finished page of the same kind (a graph without weights).

Page settings: `{{FIELD_HUE}}` = `262`, `{{FIELD_NAME}}` = `Algorithms`, `{{CONCEPT_NAME}}` = `Graph coloring`, scenario `kind` = `"graph"`, edges without `weight`.

## 1. Confirm it is really graph coloring (and which one)

Look for:

- a **conflict graph**: things that cannot share a slot, as an adjacency list, a set of pairs, or a function like `conflicts(a, b)`,
- a map from each node to its **color** (a day, a room, a register, a channel, an integer),
- a loop that, for each node, collects the colors its **already colored neighbors** use and takes the **first free one**,
- for **Welsh-Powell** (largest degree first), a sort by number of neighbors before the loop; without the sort it is plain **first-fit** greedy in the order the nodes come. **DSatur** picks, each round, the uncolored node whose neighbors use the most different colors.

It is probably something else when:

- the code tries a color, recurses, and **undoes** it when a node has none left: that is backtracking (exact k-coloring); the same picture works, but add the undo steps and say the cost is exponential,
- it only ever uses two colors and walks the graph with a queue, checking that every edge joins different colors: that is a bipartite check, which is breadth-first search (use `visualize-breadth-first-search` and say so),
- it hands out the next free slot with no graph at all (a counter or a round-robin): there is nothing to color; say so.

## 2. Pick the sample input

Use a graph of 5 to 8 nodes and at most 14 edges: the real conflict graph if it is small, otherwise the part that matters (say what you left out in the lead sentence). Choose it so **at least one node is blocked from two colors**, and include a triangle (or name the clique) so the final step can say why the count is the best possible, or a case where greedy uses one more than needed, if the user's code does. Use the user's real names shortened to 3 characters and their real color names (`Mon`, `R1`, `ch6`), place nodes so lines do not cross, and say in the lead sentence that the graph is a sample.

**The node's color is a badge, not a mark.** Write the color's name (at most 8 characters) under each colored node. Never map the colors onto marks: the marks keep their shared meaning (below), and a page that uses `settled` for "Monday" and `accent` for "Tuesday" teaches the wrong thing.

## 3. Record the run

Trace the user's real code on that graph. Every step lists all its marks again. Fill `visited` with the nodes in the order they got a color (title it with `strip`, for example "Scheduled, in order").

1. The starting state: no marks, each node's degree as its badge, and the processing order in the caption (after the sort, if there is one).
2. **One step per node:** the node marked `change` with its new color as its badge; the neighbors that already have a color marked `accent`, and the lines to them `focus`; nodes colored earlier `settled`; uncolored nodes plain with no badge. The caption names the taken colors and the first free one.
3. The finished state: every node `settled` with its color, and the number of colors used. Say whether that is the best possible (a clique of that size proves it) or that greedy may have used extra.

About 8 to 10 steps. Point each step's `line` at the code that is running: the sort, the loop, the collection of taken colors, and the pick.

## 4. Cost to mention

Greedy coloring is `O(V + E)` after the order is fixed, plus `O(V log V)` for a degree sort; say which the user's code has (a nested loop over all nodes instead of neighbors makes it `O(V²)`). It uses at most one more color than the largest degree, but it can use more colors than needed, and the order decides how many. Finding the true minimum is NP-complete for three or more colors, so exact code (backtracking, a SAT or ILP solver) only fits small graphs.

## 5. Finish

Validate the page and tell the user where it is, as the guide describes.
