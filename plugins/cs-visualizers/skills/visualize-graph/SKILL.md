---
name: visualize-graph
description: Use when the user asks to visualize, diagram, animate or explain how a graph data structure works in code you wrote or changed, for example "show me how the graph you built stores the connections", "visualize the adjacency list", or "how does this dependency graph get filled in". Produces a self-contained HTML page in the CS learning site's style that draws the nodes and edges, builds the adjacency list edge by edge with each node's neighbors written under it, and answers neighbor and edge queries with the user's real classes and lines. Typical for social or follower networks, road and route maps, package and build dependencies, service call graphs, and any Map of node to neighbors.
---

# Visualize: Graph (data structure)

Follow `../../kit/GUIDE.md` for the page, the scenario format and the writing rules. This file only adds what is specific to storing a graph. The site's lesson ("Data Structures / Graph") is the reference for the idea itself, and `../../kit/examples/bfs.html` is a finished page with the same renderer.

Page settings: `{{FIELD_HUE}}` = `160`, `{{FIELD_NAME}}` = `Data Structures`, `{{CONCEPT_NAME}}` = `Graph`, scenario `kind` = `"graph"` (leave out `weight` on the edges unless the code stores a cost).

## 1. Confirm it is really a graph

Look for all of these:

- **Nodes** (vertices) identified by an id, a name or an object.
- **Edges** between them, stored as an **adjacency list** (`Map<Id, Set<Id>>`, `Record<string, string[]>`, `node.neighbors`, `edges[from]`) or an **adjacency matrix** (`boolean[][]`, `number[][]`), or as a plain edge list (`[from, to][]`).
- No single root, and nothing that forbids **loops** or a node with many parents.

It is probably something else when:

- every node has exactly one parent and there is a root: that is a **tree** (use `visualize-tree` or `visualize-binary-tree`),
- the code walks the graph (a queue or stack of nodes to visit, a visited set): the walk is the point, so use `visualize-breadth-first-search` or `visualize-depth-first-search`; with costs and a priority queue, `visualize-greedy-algorithm` (Dijkstra) or `visualize-a-star`.

Note whether edges are **directed** (only `a → b` is stored) or **undirected** (both lists get each other), and whether they carry a **weight**. The renderer draws undirected lines: for a directed graph, say in the lead sentence which way each edge points, and write it in the captions (`A follows B`).

## 2. Pick the sample graph

Use the user's real nodes, 4 to 8 of them, with at most 14 edges and labels of at most 3 characters. Place them so no two edges cross (`x` 8 to 92, `y` 12 to 88). Include at least one node with several neighbors, one with a single neighbor, and one **loop** (a triangle), because loops are what make a graph different from a tree. Say what you left out.

## 3. Roles to look for

| Role | What to look for in the code |
| --- | --- |
| Storage | The map, list or matrix that holds the edges, and its type |
| Add node | Where a node gets its empty list (or row) |
| Add edge | Where an edge is written, and whether it is written into one list (directed) or both (undirected) |
| Neighbors | The method that returns a node's neighbors |
| Edge check | How the code answers "are a and b linked?": a set lookup, a list scan, or a matrix cell |
| Callers | Who builds the graph (from a file, an API, a config) and who queries it |

## 4. Scenario outline

8 to 14 steps. Every edge stays in the shape the whole time. Use **`edgeMarks`** to show which exist yet: `dim` for edges not added, `settled` for edges already in, `change` for the one being added. Put each node's **neighbor list in its `badge`** (`"B C D"`, at most 8 characters), so the reader sees the data structure under the picture.

1. The nodes, every edge `dim`, no badges: say what a node and an edge mean in this code.
2. **Add an edge**: the edge `change`, both end nodes `change`, the badges updated. The first time, say whether it goes into one list or both, and point at that line.
3. Repeat for each edge, briefly. For more than 8 edges, add the rest in one step and say so.
4. The finished graph: every edge `settled`, and how many entries the lists hold (twice the edges when undirected).
5. **Neighbors of a node**: the node `focus`, its neighbors `accent`, their edges `focus`. Say the cost is that one list.
6. **Is there an edge**: both nodes `focus`; if yes, the edge and the far node `accent`. Show one yes and one no, and say what the lookup is (a set, a list scan, a matrix cell).
7. The payoff: what the rest of the code does with this graph (a walk, a route, an order of builds).

Point each step's `line` at the storage, the add-edge lines, and the query methods.

## 5. Cost to mention

Adjacency list: O(V + E) memory, neighbors in O(degree), an edge check in O(1) with a set or O(degree) with a list. Matrix: O(V²) memory, an edge check in O(1), neighbors in O(V). Say which one this code uses and whether its graph is **sparse** (few edges per node, lists win) or **dense** (matrix is fine). If the code walks the graph, say whether it keeps a visited set, because a graph can have loops.

## 6. Finish

Validate the page and tell the user where it is, as the guide describes.
