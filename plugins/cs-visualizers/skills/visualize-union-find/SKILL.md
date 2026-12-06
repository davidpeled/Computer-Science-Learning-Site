---
name: visualize-union-find
description: Use when the user asks to visualize, diagram, animate or explain how union-find (a disjoint set, DSU) works in code you wrote or changed, for example "show me how the grouping you added merges accounts", "animate find with path compression" or "why does Kruskal skip this edge". Produces a self-contained HTML page in the CS learning site's style that draws the groups as a forest of parent pointers and plays union, find and path compression with the user's real items and lines, and, when the code uses it for Kruskal's algorithm or a cycle check, a second page on the graph. Typical for minimum spanning trees, connected components, islands in a grid, merging duplicate accounts or records, and cycle detection when edges are added.
---

# Visualize: Union-find (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to union-find. The site's lesson ("Data Structures / Union-find") is the reference for the idea itself.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Union-find`, scenario `kind` = `"diagram"` for the structure itself (items are `object` nodes, parent pointers are `uses` edges from child to parent), or `"graph"` for Kruskal's algorithm or another graph run built on it.

## 1. Confirm it is really union-find

Look for all of these:

- a **parent** map or array where every item starts as its own parent (`parent[x] = x`),
- a **find** that follows `parent` until it reaches an item that is its own parent, the root,
- a **union** that finds two roots and, when they differ, sets one root's parent to the other.

Often also: a `size` or `rank` per root used to decide which root goes under which (union by size or rank), and a second loop or a recursive `parent[x] = find(parent[x])` in find (path compression).

It is probably something else when:

- each item stores a group id and a merge **relabels every member** of one group: that is a quick-find array; draw it, but say merges cost O(n),
- the code walks the graph with a queue or a stack to label components: that is breadth-first or depth-first search (use `visualize-breadth-first-search` or `visualize-depth-first-search`),
- groups can be split again: union-find cannot do that, so the code is something else.

If find has no path compression or union has no size or rank rule, show the run as it is and point out in the page where a tree gets deep.

## 2. Map the code onto the roles

| Role | What to look for in the code |
| --- | --- |
| Item | What is grouped: an account id, a cell, a node of a graph |
| Parent pointer | The `parent` map or array |
| Root | An item that is its own parent; it names its group |
| find | Follows parents to the root; path compression if it repoints items on the way |
| union | Finds both roots and links one under the other; returns or ignores "already one group" |
| Size or rank | The rule that keeps the smaller tree under the bigger root, if there is one |
| Caller | What the answer is used for: taking an edge in Kruskal, merging records, counting components |

## 3. Pick the sample

Use at most **6 items** with the user's real names shortened to 3 characters, and at most **8 pointers**. Pick unions so the run shows a merge of two groups of two or more (only a root moves) and a find that walks **two hops** and gets compressed. Run the user's own code (or trace it by hand, line by line) to get the real pointers; never guess which root wins a tie.

Place items so that **nodes never move**: roots near the top, a child below or beside its parent, and leave room for a compressed pointer to go straight to the root without passing over another node. List every pointer that will **ever** exist as an edge `<child>-<parent>`, and hide the ones that do not exist yet, or no longer exist, in each step's `hidden` (a diagram step may hide edges as well as nodes).

## 4. Scenario outline (diagram)

8 to 12 steps. Colors: `accent` = a root, `focus` = the path find is walking, `change` = a pointer just set, `settled` = the answer of the step.

1. Every item alone, every one a root (`accent`), every pointer hidden.
2. A first `union`: two roots, one pointer appears (`change`). Say which rule picked the root.
3. One or two more unions of single items (one step each, or one step for both if the code does them in a loop).
4. A union of two bigger groups: both finds walk (`focus`), then only the root moves. Say that the members do not change.
5. A find that walks two hops (`focus` along the path).
6. **Path compression:** the old pointer is hidden and the new one to the root appears (`change`).
7. A union whose two finds return the **same root**: nothing changes, union reports "already one group". Say what the caller does with that answer.
8. The payoff: every item one hop from its root, the pointers `settled`.

## 5. Scenario outline (graph, for Kruskal or a cycle check)

Draw the user's graph (5 to 8 nodes) with costs. Give each node a `badge` with its group (the label of its root) so equal badges read as "connected", and fill `visited` with the nodes in the order they joined the tree (a `strip` such as "Connected, in order"). Edge colors: `focus` = tried now, `change` = taken now, `settled` = in the tree, `dim` = skipped because it would close a loop.

1. Every node its own group.
2. The edges sorted by cost (name the order in the caption).
3. One step per edge tried: taken when the badges differ (the badges then merge), skipped when they match.
4. The finish: V − 1 edges taken, the early stop if the code has one, the untried edges `dim`, and the total cost.

## 6. Trade-offs to cover

- Gains: union and find are nearly O(1) each (O(α(n)) amortized) with union by size or rank **and** path compression; O(log n) with only one of them; very little code and memory (one map or array, plus sizes).
- Costs: without either trick a tree can become a chain and find is O(n); groups can be merged but never split; listing a group's members needs a separate structure; find with path compression writes on a read, which matters for concurrent code.

## 7. Finish

Validate the page and tell the user where it is, as the guide describes.
